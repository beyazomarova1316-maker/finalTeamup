import type { NextFunction, Request, Response } from 'express';
import type { User } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { verifyToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';

declare global {
  namespace Express {
    interface Request {
      user: User | null;
    }
  }
}

async function resolveUserFromAuthHeader(authHeader?: string): Promise<User | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return null;
  }

  const decoded = verifyToken(token);
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
  });

  return user;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Giriş tələb olunur. Token tapılmadı.');
    }

    const user = await resolveUserFromAuthHeader(authHeader);
    if (!user) {
      throw new AppError(401, 'Etibarsız token və ya istifadəçi tapılmadı.');
    }

    if (!user.isActive) {
      throw new AppError(403, 'Hesabınız admin tərəfindən deaktiv edilib.');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError(401, 'Token etibarsızdır və ya müddəti bitib.'));
  }
}

export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(new AppError(401, 'Giriş tələb olunur.'));
    return;
  }

  if (req.user.role !== 'ADMIN') {
    next(new AppError(403, 'Bu əməliyyat üçün Admin icazəsi tələb olunur.'));
    return;
  }

  next();
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await resolveUserFromAuthHeader(req.headers.authorization);
    req.user = user && user.isActive ? user : null;
  } catch {
    req.user = null;
  }
  next();
}
