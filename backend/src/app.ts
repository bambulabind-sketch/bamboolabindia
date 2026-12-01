import { randomUUID } from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { storefrontRouter } from './modules/storefront/storefront.routes.js';
import { inquiryRouter } from './modules/storefront/inquiries.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { logger } from './infrastructure/logger/logger.js';
import { newsletterRouter } from './modules/newsletter/index.js';
import { env } from './config/env.js';
import { authRouter, sessionRouter } from './modules/auth/auth.routes.js';
import { accountRouter, catalogRouter } from './modules/account/account.routes.js';
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY_HOPS);
  app.use(helmet());
  app.use((_request, response, next) => {
    const requestId = randomUUID();
    response.locals.requestId = requestId;
    response.set('X-Request-Id', requestId);
    const started = Date.now();
    response.on('finish', () =>
      logger.info(
        {
          requestId,
          status: response.statusCode,
          durationMs: Date.now() - started,
        },
        'Request completed',
      ),
    );
    next();
  });
  app.get('/health/live', (_request, response) =>
    response.json({ status: 'ok' }),
  );
  app.get('/health/ready', (_request, response) => {
    const ready = mongoose.connection.readyState === 1;
    response
      .status(ready ? 200 : 503)
      .json({ status: ready ? 'ready' : 'unavailable' });
  });
  app.use('/api/v1/storefront/inquiries', inquiryRouter);
  app.use('/api/v1/storefront', storefrontRouter);
  app.use('/api/v1/newsletter', newsletterRouter);
  app.use('/api/v1/auth/sessions', sessionRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/account', accountRouter);
  app.use('/api/v1/catalog', catalogRouter);
  app.use((_request, response) =>
    response.status(404).json({
      error: { code: 'NOT_FOUND', message: 'API route not found.' },
      meta: { requestId: response.locals.requestId },
    }),
  );
  app.use(errorMiddleware);
  return app;
}
