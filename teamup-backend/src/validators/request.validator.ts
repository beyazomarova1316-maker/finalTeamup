import { z } from 'zod';

export const requestIdParamSchema = z.object({
  id: z.string().uuid('Yanlış müraciət ID formatı'),
});

export const createTeamRequestSchema = z.object({
  whyJoin: z
    .string({ required_error: 'Qoşulma səbəbi tələb olunur' })
    .trim()
    .min(1, 'Qoşulma səbəbi boş ola bilməz')
    .max(1500),
  contribution: z
    .string({ required_error: 'Töhfə təsviri tələb olunur' })
    .trim()
    .min(1, 'Töhfə təsviri boş ola bilməz')
    .max(1500),
});

export const respondTeamRequestSchema = z.object({
  status: z.enum(['Accepted', 'Rejected'], {
    required_error: 'Status Accepted və ya Rejected olmalıdır',
  }),
});
