import { z } from 'zod';
import { localStorefrontHref } from './local-links.js';
const href = z.string().transform((value, context) => {
  const local = localStorefrontHref(value);
  if (!local) { context.addIssue({ code: 'custom', message: 'Navigation must use a safe local destination' }); return z.NEVER; }
  return local;
});
const link = z.object({
  label: z.string().min(1),
  href,
  description: z.string().optional(),
  image: z
    .string()
    .regex(/^\/images\/(?:navigation|wcwd)\/[a-zA-Z0-9_.-]+$/)
    .optional(),
  cta: z.string().min(1).optional(),
  group: z.string().min(1).optional(),
});
export const homepageSchema = z
  .object({
    key: z.literal('homepage'),
    navigation: z
      .array(
        link.extend({
          id: z.string().min(1),
          children: z.array(link).optional(),
          layout: z
            .enum(['products', 'features', 'editorial', 'links'])
            .optional(),
          sectionTitle: z.string().min(1).optional(),
          actions: z.array(link).optional(),
        }),
      )
      .min(1),
    slides: z
      .array(
        z.object({
          id: z.string().min(1),
          eyebrow: z.string(),
          title: z.string().min(1),
          subtitle: z.string(),
          image: z.string().regex(/^\/images\/banner-image\/[a-zA-Z0-9_.-]+$/),
          imageAlt: z.string().min(1),
          theme: z.enum(['light', 'dark']),
          position: z.string().regex(/^\d{1,3}% \d{1,3}%$/),
          buyHref: href,
          learnHref: href,
        }),
      )
      .min(1),
  })
  .superRefine((value, context) => {
    for (const [key, items] of [
      ['slides', value.slides],
      ['navigation', value.navigation],
    ] as const) {
      if (new Set(items.map((item) => item.id)).size !== items.length)
        context.addIssue({
          code: 'custom',
          path: [key],
          message: 'IDs must be unique',
        });
    }
  });
