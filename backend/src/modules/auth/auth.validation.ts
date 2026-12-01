import { z } from 'zod';
export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
export const passwordSchema = z.string().min(15, 'Use at least 15 characters.').max(128);
export const nameSchema = z.string().trim().min(2).max(80);
export const phoneSchema = z.string().trim().regex(/^[+()0-9 .-]{7,25}$/);
export const registerSchema = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema, terms: z.literal(true) }).strict();
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) }).strict();
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(128), newPassword: passwordSchema }).strict();
export const recoverySchema = z.object({ email: emailSchema, recoveryCode: z.string().regex(/^[a-f0-9]{32}$/i), newPassword: passwordSchema }).strict();
