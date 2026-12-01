import type { ErrorRequestHandler } from 'express';
import { AppError } from '../shared/errors/app-error.js';
import { logger } from '../infrastructure/logger/logger.js';

export const errorMiddleware: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next,
) => {
  const bodyType =
    typeof error === 'object' && error !== null && 'type' in error
      ? error.type
      : null;
  const normalized =
    bodyType === 'entity.parse.failed'
      ? new AppError(400, 'INVALID_JSON', 'Send a valid JSON request.')
      : bodyType === 'entity.too.large'
        ? new AppError(413, 'PAYLOAD_TOO_LARGE', 'The request is too large.')
        : error;
  const operational = normalized instanceof AppError ? normalized : null;
  response.set('Cache-Control', 'no-store');
  logger.error(
    { err: normalized, requestId: response.locals.requestId },
    'Request failed',
  );
  response.status(operational?.status ?? 500).json({
    error: {
      code: operational?.code ?? 'INTERNAL_ERROR',
      message:
        operational?.message ?? 'Something went wrong. Please try again.',
    },
    meta: { requestId: response.locals.requestId },
  });
};
