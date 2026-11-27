import { ProjectStatus as PrismaProjectStatus } from '@prisma/client';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  serializeProject,
  serializeTeamRequest,
  serializeUser,
} from '../utils/serializers';

export const createRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const { id: projectId } = req.params as { id: string };
  const { whyJoin, contribution } = req.body as {
    whyJoin: string;
    contribution: string;
  };
  const userId = req.user.id;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: { select: { userId: true } } },
  });

  if (!project) {
    throw new AppError(404, 'Layihə tapılmadı.');
  }

  if (project.ownerId === userId) {
    throw new AppError(400, 'Öz layihənizə müraciət edə bilməzsiniz.');
  }

  if (project.members.some((m) => m.userId === userId)) {
    throw new AppError(400, 'Artıq bu layihənin komanda üzvüsünüz.');
  }

  const existingRequest = await prisma.teamRequest.findUnique({
    where: {
      projectId_userId: { projectId, userId },
    },
  });

  if (existingRequest) {
    throw new AppError(409, 'Bu layihəyə artıq müraciət etmisiniz.');
  }

  if (
    project.status !== PrismaProjectStatus.Open ||
    project.members.length >= project.teamSize
  ) {
    throw new AppError(
      400,
      'Layihə yeni üzvlər üçün açıq deyil və ya komanda artıq dolub.'
    );
  }

  const created = await prisma.teamRequest.create({
    data: {
      projectId,
      userId,
      whyJoin: whyJoin.trim(),
      contribution: contribution.trim(),
      status: 'Pending',
    },
  });

  res.status(201).json({
    request: serializeTeamRequest(created),
  });
});

export const getReceivedRequests = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const requests = await prisma.teamRequest.findMany({
    where: {
      project: { ownerId: req.user.id },
    },
    include: {
      user: true,
      project: {
        include: {
          members: { select: { userId: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const result = requests.map((r) => ({
    ...serializeTeamRequest(r),
    applicant: serializeUser(r.user, {
      includeContact: r.status === 'Accepted',
    }),
    project: serializeProject(r.project),
  }));

  res.status(200).json({ requests: result });
});

export const getSentRequests = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const requests = await prisma.teamRequest.findMany({
    where: { userId: req.user.id },
    include: {
      project: {
        include: {
          members: { select: { userId: true } },
          owner: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const result = requests.map((r) => ({
    ...serializeTeamRequest(r),
    project: serializeProject({
      ...r.project,
      owner: {
        id: r.project.owner.id,
        fullName: r.project.owner.fullName,
        university: r.project.owner.university,
        githubUrl: r.project.owner.githubUrl,
      },
    }),
    owner: serializeUser(r.project.owner, {
      includeContact: r.status === 'Accepted',
    }),
  }));

  res.status(200).json({ requests: result });
});

export const respondToRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const { id } = req.params as { id: string };
  const { status } = req.body as { status: 'Accepted' | 'Rejected' };
  const currentUserId = req.user.id;

  const { updatedRequest, updatedProject } = await prisma.$transaction(
    async (tx) => {
      const existing = await tx.teamRequest.findUnique({
        where: { id },
        include: {
          project: {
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
          },
        },
      });

      if (!existing) {
        throw new AppError(404, 'Müraciət tapılmadı.');
      }

      if (existing.project.ownerId !== currentUserId) {
        throw new AppError(
          403,
          'Yalnız layihə sahibi bu müraciətə cavab verə bilər.'
        );
      }

      if (existing.status !== 'Pending') {
        throw new AppError(
          400,
          'Yalnız gözləmədə olan (Pending) müraciətin statusu yenilənə bilər.'
        );
      }

      let projUpdated = existing.project;

      if (status === 'Accepted') {
        const currentMembers = existing.project.members;
        const isAlreadyMember = currentMembers.some(
          (m) => m.userId === existing.userId
        );

        if (!isAlreadyMember) {
          if (currentMembers.length >= existing.project.teamSize) {
            throw new AppError(400, 'Komandada boş yer qalmayıb.');
          }

          const newCount = currentMembers.length + 1;
          projUpdated = await tx.project.update({
            where: { id: existing.projectId },
            data: {
              ...(newCount >= existing.project.teamSize
                ? { status: PrismaProjectStatus.InProgress }
                : {}),
              members: {
                create: { userId: existing.userId },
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
        }
      }

      const reqUpdated = await tx.teamRequest.update({
        where: { id },
        data: { status },
      });

      return { updatedRequest: reqUpdated, updatedProject: projUpdated };
    },
    { maxWait: 10000, timeout: 20000 }
  );

  res.status(200).json({
    request: serializeTeamRequest(updatedRequest),
    project: serializeProject(updatedProject),
  });
});

export const deleteRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  const { id } = req.params as { id: string };

  const existing = await prisma.teamRequest.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Müraciət tapılmadı.');
  }

  if (existing.userId !== req.user.id) {
    throw new AppError(403, 'Yalnız öz müraciətinizi ləğv edə bilərsiniz.');
  }

  if (existing.status !== 'Pending') {
    throw new AppError(
      400,
      'Yalnız gözləmədə olan (Pending) müraciət ləğv edilə bilər.'
    );
  }

  await prisma.teamRequest.delete({ where: { id } });

  res.status(200).json({
    message: 'Müraciət uğurla ləğv edildi.',
    id,
  });
});
