import type { Request, Response } from 'express';
import { AppError } from '../../shared/errors/app-error.js';
import { requestSubscription } from './newsletter.service.js';
import { subscriptionSchema } from './newsletter.validation.js';

export async function subscribeController(
  request: Request,
  response: Response,
) {
  const result = subscriptionSchema.safeParse(request.body);
  if (!result.success)
    throw new AppError(
      400,
      'INVALID_SUBSCRIPTION',
      'Enter a valid email address and agree to receive marketing emails.',
    );
  const data = await requestSubscription(result.data);
  response.set('Cache-Control', 'no-store');
  response
    .status(202)
    .json({ data, meta: { requestId: response.locals.requestId } });
}
