import { z } from 'zod';

const experienceEnum = z.enum(['Beginner', 'Intermediate', 'Advanced']);
const projectStatusEnum = z.enum(['Open', 'In Progress', 'Completed']);

export const projectIdParamSchema = z.object({
  id: z.string().uuid('Yanlış layihə ID formatı'),
});

export const getProjectsQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  skill: z.string().trim().optional(),
  experience: z
    .enum(['All', 'Beginner', 'Intermediate', 'Advanced'])
    .optional(),
  sort: z.enum(['newest', 'match']).optional().default('newest'),
});

export const createProjectSchema = z.object({
  title: z
    .string({ required_error: 'Layihə adı tələb olunur' })
    .trim()
    .min(1, 'Layihə adı boş ola bilməz')
    .max(150),
  description: z
    .string({ required_error: 'Təsvir tələb olunur' })
    .trim()
    .min(1, 'Layihə təsviri boş ola bilməz')
    .max(3000),
  goal: z
    .string({ required_error: 'Məqsəd tələb olunur' })
    .trim()
    .min(1, 'Layihə məqsədi boş ola bilməz')
    .max(1000),
  category: z
    .string({ required_error: 'Kateqoriya tələb olunur' })
    .trim()
    .min(1, 'Kateqoriya boş ola bilməz')
    .max(100),
  requiredSkills: z
    .array(z.string().trim().min(1))
    .min(1, 'Ən azı 1 tələb olunan bacarıq seçilməlidir'),
  teamSize: z
    .number({ required_error: 'Komanda ölçüsü tələb olunur' })
    .int('Komanda ölçüsü tam ədəd olmalıdır')
    .min(2, 'Komanda ölçüsü minimum 2 olmalıdır')
    .max(20, 'Komanda ölçüsü maksimum 20 ola bilər'),
  experienceLevel: experienceEnum,
  deadline: z.string().trim().optional().nullable(),
});

export const updateProjectSchema = createProjectSchema;

export const updateProjectStatusSchema = z.object({
  status: projectStatusEnum,
});
