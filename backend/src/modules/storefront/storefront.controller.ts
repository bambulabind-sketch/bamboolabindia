import type { Request, Response } from 'express';
import { getHomepage } from './storefront.service.js';
export async function homepageController(
  _request: Request,
  response: Response,
) {
  const content = await getHomepage();
  response.set(
    'Cache-Control',
    'public, max-age=30, stale-while-revalidate=60',
  );
  response.json({
    data: content,
    meta: { requestId: response.locals.requestId },
  });
}
