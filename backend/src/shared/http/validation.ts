import { z } from 'zod';
import { AppError } from '../errors/app-error.js';
export function validate<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (!result.success) throw new AppError(400, 'VALIDATION_ERROR', result.error.issues.map(issue => issue.message).slice(0, 3).join(' '));
  return result.data;
}
export const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid record identifier.');
export function recordId(value: unknown) { return validate(objectId, value); }
