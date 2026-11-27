import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { signToken } from '../utils/jwt';
import { serializeUser } from '../utils/serializers';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { fullName, email, password } = req.body as {
    fullName: string;
    email: string;
    password: string;
  };

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
  });

  if (existingUser) {
    throw new AppError(409, 'Bu email ünvanı artıq qeydiyyatdan keçib.', [
      { field: 'email', message: 'Bu email artıq istifadə olunur' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
      isActive: true,
      profileCompleted: false,
    },
  });

  const token = signToken({ userId: user.id, role: user.role });

  res.status(201).json({
    token,
    user: serializeUser(user, { includeContact: true }),
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as {
    email: string;
    password: string;
  };

  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
  });

  if (!user) {
    throw new AppError(401, 'Email və ya şifrə yanlışdır.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(401, 'Email və ya şifrə yanlışdır.');
  }

  if (!user.isActive) {
    throw new AppError(403, 'Hesabınız admin tərəfindən deaktiv edilib.');
  }

  const token = signToken({ userId: user.id, role: user.role });

  res.status(200).json({
    token,
    user: serializeUser(user, { includeContact: true }),
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'Giriş tələb olunur.');
  }

  res.status(200).json({
    user: serializeUser(req.user, { includeContact: true }),
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as { email: string };
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
  });

  if (!user) {
    throw new AppError(404, 'Bu email ünvanı ilə istifadəçi tapılmadı.');
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetCode: code,
      resetCodeExpiresAt: expiresAt,
    },
  });

  res.status(200).json({
    message: '6 rəqəmli təsdiq kodu yaradıldı (15 dəqiqə ərzində etibarlıdır).',
    demoCode: code,
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email, code, newPassword } = req.body as {
    email: string;
    code: string;
    newPassword: string;
  };
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findFirst({
    where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
  });

  if (!user) {
    throw new AppError(404, 'İstifadəçi tapılmadı.');
  }

  if (
    !user.resetCode ||
    !user.resetCodeExpiresAt ||
    user.resetCode !== code.trim() ||
    user.resetCodeExpiresAt <= new Date()
  ) {
    throw new AppError(400, 'Təsdiq kodu yanlışdır və ya vaxtı bitib.');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetCode: null,
      resetCodeExpiresAt: null,
    },
  });

  res.status(200).json({
    message: 'Şifrəniz uğurla yeniləndi.',
  });
});
