import { createHash } from 'node:crypto';
import type { RequestHandler } from 'express';
import { RateLimitBucket } from '../infrastructure/security/rate-limit.model.js';
import { AppError } from '../shared/errors/app-error.js';

export function mongoRateLimit(
  name: string,
  max: number,
  windowMs: number,
): RequestHandler {
  return async (request, response, next) => {
    const now = Date.now();
    const window = Math.floor(now / windowMs);
    const identity = request.ip || request.socket.remoteAddress || 'unknown';
    const key = createHash('sha256')
      .update(name + ':' + identity + ':' + window)
      .digest('hex');
    const expiresAt = new Date((window + 1) * windowMs);
    let bucket;
    try {
      bucket = await RateLimitBucket.findOneAndUpdate(
        { _id: key },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
        { upsert: true, new: true },
      ).lean();
    } catch (error) {
      if (
        typeof error !== 'object' ||
        error === null ||
        !('code' in error) ||
        error.code !== 11000
      )
        throw error;
      bucket = await RateLimitBucket.findOneAndUpdate(
        { _id: key },
        { $inc: { count: 1 } },
        { new: true },
      ).lean();
    }
    if (!bucket || bucket.count > max) {
      response.set(
        'Retry-After',
        String(Math.max(1, Math.ceil((expiresAt.getTime() - now) / 1000))),
      );
      throw new AppError(
        429,
        'RATE_LIMITED',
        'Too many requests. Please try again later.',
      );
    }
    next();
  };
}
