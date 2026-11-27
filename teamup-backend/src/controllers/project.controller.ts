import type { ExperienceLevel, Prisma } from '@prisma/client';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { calculateMatch } from '../utils/match';
import {
  type ApiProjectStatus,
  serializeProject,
  serializeUser,
  toPrismaProjectStatus,
} from '../utils/serializers';

export const getProjects = asyncHandler(async (req: Request, res: Response) => {
  const { search, category, skill, experience, sort } = req.query as {
    search?: string;
    category?: string;
    skill?: string;
    experience?: 'All' | ExperienceLevel;
    sort?: 'newest' | 'match';
  };

  const andConditions: Prisma.ProjectWhereInput[] = [];

  if (search) {
    andConditions.push({
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ],
    });
  }

  if (category && category.toLowerCase() !== 'all') {
    andConditions.push({
      category: { equals: category, mode: 'insensitive' },
    });
  }

  if (experience && experience !== 'All') {
    andConditions.push({ experienceLevel: experience });
  }

  const projects = await prisma.project.findMany({
    where: andConditions.length > 0 ? { AND: andConditions } : undefined,
    include: {
      members: { select: { userId: true } },
      owner: {
        select: {
          id: true,
          fullName: true,
          university: true,
          githubUrl: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const normalizedSkill = skill?.trim().toLowerCase();
  const filtered =
    normalizedSkill && normalizedSkill !== 'all'
      ? projects.filter((p) =>
          p.requiredSkills.some((s) => s.toLowerCase() === normalizedSkill)
        )
      : projects;

  const serialized = filtered.map(serializeProject);

  if (sort === 'match' && req.user && req.user.skills.length > 0) {
    const userSkills = req.user.skills;
    serialized.sort((a, b) => {
      const diff =
        calculateMatch(userSkills, b.requiredSkills) -
        calculateMatch(userSkills, a.requiredSkills);
      if (diff !== 0) return diff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  res.status(200).json({ projects: serialized });
});

export const getProjectById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      owner: true,
      members: {
        include: { user: true },
        orderBy: { joinedAt: 'asc' },
      },
    },
  });

  if (!project) {
    throw new AppError(404, 'Layihə tapılmadı.');
  }

  const memberIds = project.members.map((m) => m.userId);
  const includeContact = Boolean(
    req.user &&
      (req.user.role === 'ADMIN' || memberIds.includes(req.user.id))
  );

  res.status(200).json({
    project: serializeProject(project),
    owner: serializeUser(project.owner, { includeContact }),
    members: project.members.map((m) =>
      serializeUser(m.user, { includeContact })
    ),
  });
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const {
    title,
    description,
    goal,
    category,
    requiredSkills,
    teamSize,
    experienceLevel,
    deadline,
  } = req.body as {
    title: string;
    description: string;
    goal: string;
    category: string;
    requiredSkills: string[];
    teamSize: number;
    experienceLevel: ExperienceLevel;
    deadline?: string | null;
  };

  const userId = req.user.id;

  const project = await prisma.project.create({
    data: {
      title: title.trim(),
      description: description.trim(),
      goal: goal.trim(),
      category: category.trim(),
      ownerId: userId,
      requiredSkills,
      teamSize,
      status: 'Open',
      experienceLevel,
      deadline: deadline && deadline.trim() ? deadline.trim() : null,
      members: {
        create: { userId },
      },
    },
    include: {
      members: { select: { userId: true } },
      owner: {
        select: {
          id: true,
          fullName: true,
          university: true,
          githubUrl: true,
        },
      },
    },
  });

  res.status(201).json({
    project: serializeProject(project),
  });
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const { id } = req.params as { id: string };
  const existing = await prisma.project.findUnique({
    where: { id },
    include: { members: { select: { userId: true } } },
  });

  if (!existing) {
    throw new AppError(404, 'Layihə tapılmadı.');
  }

  if (existing.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError(403, 'Bu layihəni yeniləmək üçün icazəniz yoxdur.');
  }

  const {
    title,
    description,
    goal,
    category,
    requiredSkills,
    teamSize,
    experienceLevel,
    deadline,
  } = req.body as {
    title: string;
    description: string;
    goal: string;
    category: string;
    requiredSkills: string[];
    teamSize: number;
    experienceLevel: ExperienceLevel;
    deadline?: string | null;
  };

  if (teamSize < existing.members.length) {
    throw new AppError(
      400,
      `Komanda ölçüsü mövcud üzvlərin sayından (${existing.members.length}) az ola bilməz.`
    );
  }

  const updated = await prisma.project.update({
    where: { id },
    data: {
      title: title.trim(),
      description: description.trim(),
      goal: goal.trim(),
      category: category.trim(),
      requiredSkills,
      teamSize,
      experienceLevel,
      deadline: deadline && deadline.trim() ? deadline.trim() : null,
    },
    include: {
      members: { select: { userId: true } },
      owner: {
        select: {
          id: true,
          fullName: true,
          university: true,
          githubUrl: true,
        },
      },
    },
  });

  res.status(200).json({
    project: serializeProject(updated),
  });
});

export const updateProjectStatus = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const { id } = req.params as { id: string };
  const { status } = req.body as { status: ApiProjectStatus };

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Layihə tapılmadı.');
  }

  if (existing.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError(403, 'Bu layihənin statusunu dəyişmək üçün icazəniz yoxdur.');
  }

  const updated = await prisma.project.update({
    where: { id },
    data: {
      status: toPrismaProjectStatus(status),
    },
    include: {
      members: { select: { userId: true } },
      owner: {
        select: {
          id: true,
          fullName: true,
          university: true,
          githubUrl: true,
        },
      },
    },
  });

  res.status(200).json({
    project: serializeProject(updated),
  });
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const { id } = req.params as { id: string };

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Layihə tapılmadı.');
  }

  if (existing.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError(403, 'Bu layihəni silmək üçün icazəniz yoxdur.');
  }

  await prisma.project.delete({ where: { id } });

  res.status(200).json({
    message: 'Layihə uğurla silindi.',
    id,
  });
});
