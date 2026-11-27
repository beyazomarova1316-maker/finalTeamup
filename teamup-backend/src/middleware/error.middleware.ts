import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError, type FieldError } from '../utils/AppError';
import { env } from '../config/env';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, `Endpoint tapılmadı: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const errors: FieldError[] = err.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
    res.status(400).json({
      success: false,
      message: errors[0]?.message || 'Validasiya xətası',
      errors,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.join(', ')
        : 'field';
      res.status(409).json({
        success: false,
        message: 'Bu məlumat artıq mövcuddur.',
        errors: [{ field: target, message: 'Artıq mövcuddur' }],
      });
      return;
    }

    if (err.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Axtarılan qeyd tapılmadı.',
      });
      return;
    }
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({
      success: false,
      message: 'Yanlış JSON formatı göndərilib.',
    });
    return;
  }

  console.error('[Unhandled Error]', err);
  const message =
    env.nodeEnv === 'production'
      ? 'Serverdə daxili xəta baş verdi.'
      : err instanceof Error
      ? err.message
      : 'Serverdə daxili xəta baş verdi.';

  res.status(500).json({
    success: false,
    message,
  });
}
