import { z } from 'zod';
import { emailSchema, nameSchema, phoneSchema } from '../auth/auth.validation.js';
export const profileSchema = z.object({ name: nameSchema, email: emailSchema, phone: z.union([phoneSchema, z.literal('')]),
  currentPassword: z.string().max(128).optional() }).strict();
export const addressSchema = z.object({
  label: z.string().trim().min(1).max(30), fullName: nameSchema, phone: phoneSchema,
  line1: z.string().trim().min(3).max(150), line2: z.string().trim().max(150).default(''),
  city: z.string().trim().min(2).max(80), region: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(15), country: z.string().trim().min(2).max(60),
  isDefault: z.boolean().default(false),
}).strict();
export const preferencesSchema = z.object({ orderUpdates: z.boolean(), marketing: z.boolean() }).strict();
