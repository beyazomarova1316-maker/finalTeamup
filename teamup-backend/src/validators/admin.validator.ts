import { z } from 'zod';

export const adminSearchQuerySchema = z.object({
  search: z.string().trim().optional(),
});

export const adminIdParamSchema = z.object({
  id: z.string().uuid('Yanlış ID formatı'),
});

export const adminUpdateProjectStatusSchema = z.object({
  status: z.enum(['Open', 'In Progress', 'Completed']),
});
