import { AppError } from '../../shared/errors/app-error.js';
import { findHomepage } from './storefront.repository.js';
import { homepageSchema } from './storefront.validation.js';

export async function getHomepage() {
  const content = await findHomepage();
  if (!content)
    throw new AppError(
      503,
      'CONTENT_NOT_CONFIGURED',
      'Homepage content is not available yet.',
    );
  return homepageSchema.parse(content);
}
