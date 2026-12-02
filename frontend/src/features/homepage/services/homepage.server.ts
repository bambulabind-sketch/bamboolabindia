import 'server-only';
import { cache } from 'react';
import { apiOrigin } from '@/lib/api/server-origin';
import type { HomepageContent } from '../types/homepage.types';
export const getHomepage = cache(async (): Promise<HomepageContent> => {
  const response = await fetch(new URL('/api/v1/storefront/homepage', apiOrigin), {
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
