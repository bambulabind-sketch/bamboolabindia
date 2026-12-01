import express, { Router, type RequestHandler } from 'express';
import { env } from '../../config/env.js';
import { AppError } from '../../shared/errors/app-error.js';
import { mongoRateLimit } from '../../middleware/rate-limit.middleware.js';
import { subscribeController } from './newsletter.controller.js';

const requireStorefrontOrigin: RequestHandler = (request, _response, next) => {
  const origins = new Set([new URL(env.PUBLIC_APP_ORIGIN).origin]);
  if (env.NODE_ENV !== 'production') origins.add('http://127.0.0.1:3000');
  if (
    !origins.has(request.get('Origin') || '') ||
    request.get('X-Requested-With') !== 'commerce-storefront'
  ) {
    throw new AppError(
      403,
      'ORIGIN_NOT_ALLOWED',
      'This request must come from the storefront.',
    );
  }
  next();
};

export const newsletterRouter = Router();
newsletterRouter.post(
  '/subscriptions',
  requireStorefrontOrigin,
  mongoRateLimit('newsletter', 30, 10 * 60 * 1000),
  express.json({ limit: '4kb' }),
  subscribeController,
);
