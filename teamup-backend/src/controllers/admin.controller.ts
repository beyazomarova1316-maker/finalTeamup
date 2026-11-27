import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  type ApiProjectStatus,
  serializeProject,
  serializeUser,
  toPrismaProjectStatus,
} from '../utils/serializers';

export const getAdminStats = asyncHandler(async (_req: Request, res: Response) => {
  const [totalUsers, activeUsers, totalProjects, pendingRequests] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.project.count(),
      prisma.teamRequest.count({ where: { status: 'Pending' } }),
    ]);

  res.status(200).json({
    totalUsers,
    activeUsers,
    totalProjects,
    pendingRequests,
  });
});

export const getAdminUsers = asyncHandler(async (req: Request, res: Response) => {
  const { search } = req.query as { search?: string };

  const users = await prisma.user.findMany({
    where: search
      ? {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({
    users: users.map((u) => serializeUser(u, { includeContact: true })),
  });
});

export const toggleUserStatus = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError(404, 'İstifadəçi tapılmadı.');
  }

  if (user.role === 'ADMIN') {
    throw new AppError(403, 'Admin rolu olan istifadəçi bloklana bilməz.');
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive: !user.isActive },
  });

  res.status(200).json({
    user: serializeUser(updated, { includeContact: true }),
  });
});

export const deleteAdminUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError(404, 'İstifadəçi tapılmadı.');
  }

  if (user.role === 'ADMIN') {
    throw new AppError(403, 'Admin rolu olan istifadəçi silinə bilməz.');
  }

  await prisma.user.delete({ where: { id } });

  res.status(200).json({
    message: 'İstifadəçi uğurla silindi.',
    id,
  });
});

export const getAdminProjects = asyncHandler(async (req: Request, res: Response) => {
  const { search } = req.query as { search?: string };

  const projects = await prisma.project.findMany({
    where: search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { category: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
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

  res.status(200).json({
    projects: projects.map(serializeProject),
  });
});

export const updateAdminProjectStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const { status } = req.body as { status: ApiProjectStatus };

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Layihə tapılmadı.');
    }

    const updated = await prisma.project.update({
      where: { id },
      data: { status: toPrismaProjectStatus(status) },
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
  }
);

export const deleteAdminProject = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Layihə tapılmadı.');
    }

    await prisma.project.delete({ where: { id } });

    res.status(200).json({
      message: 'Layihə uğurla silindi.',
      id,
    });
  }
);
