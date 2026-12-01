import 'server-only';
import { cache } from 'react';
import type { HomepageContent } from '../types/homepage.types';
export const getHomepage = cache(async (): Promise<HomepageContent> => {
  const origin = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
  const response = await fetch(new URL('/api/v1/storefront/homepage', origin), {
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok)
    throw new Error(
      'The storefront is temporarily unavailable. Please try again shortly.',
    );
  const payload = (await response.json()) as { data: HomepageContent };
  return payload.data;
});
