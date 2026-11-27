import type { ExperienceLevel, Prisma } from '@prisma/client';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { serializeUser } from '../utils/serializers';

async function getTeammateIds(userId: string): Promise<Set<string>> {
  const memberships = await prisma.projectMember.findMany({
    where: { userId },
    select: { projectId: true },
  });

  if (memberships.length === 0) {
    return new Set();
  }

  const projectIds = memberships.map((m) => m.projectId);
  const coMembers = await prisma.projectMember.findMany({
    where: { projectId: { in: projectIds } },
    select: { userId: true },
  });

  return new Set(coMembers.map((m) => m.userId));
}

function normalizeOptionalString(value?: string | null): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const { search, skill, university, experience } = req.query as {
    search?: string;
    skill?: string;
    university?: string;
    experience?: 'All' | ExperienceLevel;
  };

  const andConditions: Prisma.UserWhereInput[] = [
    { role: { not: 'ADMIN' } },
    { isActive: true },
  ];

  if (req.user) {
    andConditions.push({ id: { not: req.user.id } });
  }

  if (search) {
    andConditions.push({
      OR: [
        { fullName: { contains: search, mode: 'insensitive' } },
        { major: { contains: search, mode: 'insensitive' } },
      ],
    });
  }

  if (university) {
    andConditions.push({
      university: { contains: university, mode: 'insensitive' },
    });
  }

  if (experience && experience !== 'All') {
    andConditions.push({ experience });
  }

  const users = await prisma.user.findMany({
    where: { AND: andConditions },
    orderBy: { createdAt: 'desc' },
  });

  const normalizedSkill = skill?.trim().toLowerCase();
  const filteredUsers =
    normalizedSkill && normalizedSkill !== 'all'
      ? users.filter((u) =>
          u.skills.some((s) => s.toLowerCase() === normalizedSkill)
        )
      : users;

  const teammateIds = req.user ? await getTeammateIds(req.user.id) : new Set<string>();

  const serialized = filteredUsers.map((u) => {
    const includeContact = Boolean(
      req.user &&
        (req.user.role === 'ADMIN' ||
          req.user.id === u.id ||
          teammateIds.has(u.id))
    );
    return serializeUser(u, { includeContact });
  });

  res.status(200).json({ users: serialized });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError(404, 'İstifadəçi tapılmadı.');
  }

  let includeContact = false;
  if (req.user) {
    if (req.user.role === 'ADMIN' || req.user.id === user.id) {
      includeContact = true;
    } else {
      const teammateIds = await getTeammateIds(req.user.id);
      includeContact = teammateIds.has(user.id);
    }
  }

  res.status(200).json({
    user: serializeUser(user, { includeContact }),
  });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const {
    fullName,
    university,
    major,
    about,
    avatar,
    phone,
    githubUrl,
    linkedinUrl,
    skills,
    interests,
    experience,
  } = req.body as {
    fullName: string;
    university: string;
    major: string;
    about: string;
    avatar?: string | null;
    phone?: string | null;
    githubUrl?: string | null;
    linkedinUrl?: string | null;
    skills: string[];
    interests: string[];
    experience: ExperienceLevel;
  };

  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      fullName: fullName.trim(),
      university: university.trim(),
      major: major.trim(),
      about: about.trim(),
      ...(avatar !== undefined ? { avatar: normalizeOptionalString(avatar) } : {}),
      phone: normalizeOptionalString(phone),
      githubUrl: normalizeOptionalString(githubUrl),
      linkedinUrl: normalizeOptionalString(linkedinUrl),
      skills,
      interests,
      experience,
      profileCompleted: true,
    },
  });

  res.status(200).json({
    user: serializeUser(updated, { includeContact: true }),
  });
});
