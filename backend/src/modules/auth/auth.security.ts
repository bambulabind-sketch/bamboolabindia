import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, Response, RequestHandler } from 'express';
import { Session } from './session.model.js';
import { User } from '../users/users.model.js';
import { AppError } from '../../shared/errors/app-error.js';
import { env } from '../../config/env.js';
export const cookieName = env.NODE_ENV === 'production' ? '__Host-commerce_session' : 'commerce_session';
export const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export const secret = () => randomBytes(32).toString('hex');
export const cookieValue = (request: Request) => {
  const raw = request.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  return raw && /^[a-f0-9]{64}$/.test(raw) ? raw : null;
};
export function clearCookie(response: Response) {
  response.clearCookie(cookieName, { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });
}
export async function issueSession(request: Request, response: Response, user?: { _id: unknown; authVersion?: number }) {
  const token = secret(), csrfToken = secret();
  const ttl = user ? 7 * 24 * 60 * 60 * 1000 : 30 * 60 * 1000;
  const session = await Session.create({ tokenHash: digest(token), csrfToken, userId: user?._id ?? null,
    authVersion: user?.authVersion ?? 0, expiresAt: new Date(Date.now() + ttl), userAgent: (request.get('user-agent') || '').slice(0, 160) });
  const previous = cookieValue(request);
  if (previous) await Session.deleteOne({ tokenHash: digest(previous) });
  response.cookie(cookieName, token, { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: ttl });
  return session;
}
export const loadSession: RequestHandler = async (request, response, next) => {
  response.set('Cache-Control', 'no-store');
  const token = cookieValue(request);
  const session = token ? await Session.findOne({ tokenHash: digest(token), expiresAt: { $gt: new Date() } }) : null;
  response.locals.session = session;
  if (session?.userId) {
    const user = await User.findOne({ _id: session.userId, authVersion: session.authVersion });
    if (user) response.locals.user = user;
    else { await Session.deleteOne({ _id: session._id }); response.locals.session = null; clearCookie(response); }
  }
  next();
};
export const requireUser: RequestHandler = (_request, response, next) => {
  if (!response.locals.user) throw new AppError(401, 'UNAUTHENTICATED', 'Please sign in to continue.');
  next();
};
export const requireCSRF: RequestHandler = (request, response, next) => {
  const allowed = new Set([env.PUBLIC_APP_ORIGIN]);
  if (env.NODE_ENV !== 'production') allowed.add('http://127.0.0.1:3000');
  if (!allowed.has(request.get('origin') || '') || request.get('sec-fetch-site') === 'cross-site')
    throw new AppError(403, 'ORIGIN_REJECTED', 'This request must come from the storefront.');
  const expected = response.locals.session?.csrfToken, received = request.get('x-csrf-token');
  if (!expected || !received || received.length !== expected.length || !timingSafeEqual(Buffer.from(received), Buffer.from(expected)))
    throw new AppError(403, 'CSRF_INVALID', 'Your form expired. Please try again.');
  next();
};
export function owner(response: Response): string { return String(response.locals.user._id); }
