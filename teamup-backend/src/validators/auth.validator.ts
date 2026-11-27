import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z
    .string({ required_error: 'Ad və soyad tələb olunur' })
    .trim()
    .min(1, 'Ad və soyad boş ola bilməz')
    .max(120, 'Ad və soyad maksimum 120 simvol ola bilər'),
  email: z
    .string({ required_error: 'Email tələb olunur' })
    .trim()
    .toLowerCase()
    .email('Düzgün email daxil edin'),
  password: z
    .string({ required_error: 'Şifrə tələb olunur' })
    .min(6, 'Şifrə ən azı 6 simvoldan ibarət olmalıdır')
    .max(128, 'Şifrə çox uzundur'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email tələb olunur' })
    .trim()
    .toLowerCase()
    .email('Düzgün email daxil edin'),
  password: z
    .string({ required_error: 'Şifrə tələb olunur' })
    .min(1, 'Şifrə boş ola bilməz'),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email tələb olunur' })
    .trim()
    .toLowerCase()
    .email('Düzgün email daxil edin'),
});

export const resetPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email tələb olunur' })
    .trim()
    .toLowerCase()
    .email('Düzgün email daxil edin'),
  code: z
    .string({ required_error: 'Təsdiq kodu tələb olunur' })
    .trim()
    .min(6, 'Təsdiq kodu 6 rəqəm olmalıdır')
    .max(6, 'Təsdiq kodu 6 rəqəm olmalıdır'),
  newPassword: z
    .string({ required_error: 'Yeni şifrə tələb olunur' })
    .min(6, 'Yeni şifrə ən azı 6 simvoldan ibarət olmalıdır')
    .max(128, 'Şifrə çox uzundur'),
});
