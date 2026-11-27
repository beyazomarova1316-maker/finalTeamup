import { z } from 'zod';

const experienceEnum = z.enum(['Beginner', 'Intermediate', 'Advanced']);

export const getUsersQuerySchema = z.object({
  search: z.string().trim().optional(),
  skill: z.string().trim().optional(),
  university: z.string().trim().optional(),
  experience: z
    .enum(['All', 'Beginner', 'Intermediate', 'Advanced'])
    .optional(),
});

export const updateProfileSchema = z.object({
  fullName: z
    .string({ required_error: 'Ad və soyad tələb olunur' })
    .trim()
    .min(1, 'Ad və soyad boş ola bilməz')
    .max(120),
  university: z.string().trim().max(150).default(''),
  major: z.string().trim().max(150).default(''),
  about: z.string().trim().max(2000).default(''),
  avatar: z.string().trim().optional().nullable(),
  phone: z.string().trim().max(40).optional().nullable(),
  githubUrl: z.string().trim().max(255).optional().nullable(),
  linkedinUrl: z.string().trim().max(255).optional().nullable(),
  skills: z.array(z.string().trim().min(1)).default([]),
  interests: z.array(z.string().trim().min(1)).default([]),
  experience: experienceEnum.default('Beginner'),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid('Yanlış istifadəçi ID formatı'),
});
