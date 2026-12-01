import { z } from 'zod';

export const subscriptionSchema = z
  .object({
    email: z.preprocess(
      (value) =>
        typeof value === 'string' ? value.trim().toLowerCase() : value,
      z.email().max(254),
    ),
    consent: z.literal(true),
  })
  .strict();

export type SubscriptionInput = z.infer<typeof subscriptionSchema>;
