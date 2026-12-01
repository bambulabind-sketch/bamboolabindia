import type { Request, Response } from 'express';
import { z } from 'zod';
import { userDTO } from '../users/users.model.js';
import { Session } from './session.model.js';
import { validate, recordId } from '../../shared/http/validation.js';
import { registerSchema, loginSchema, changePasswordSchema, recoverySchema } from './auth.validation.js';
import { issueSession, clearCookie, owner } from './auth.security.js';
import { registerUser, loginUser, changePassword, resetWithRecovery, generateRecoveryCode } from './auth.service.js';
export const send = (response: Response, data: unknown, status = 200) => response.status(status).json({ data, meta: { requestId: response.locals.requestId } });
export async function sessionController(_request: Request, response: Response) {
  send(response, { user: response.locals.user ? userDTO(response.locals.user) : null, csrfToken: response.locals.session?.csrfToken ?? null });
}
export async function csrfController(request: Request, response: Response) {
  const session = response.locals.session ?? await issueSession(request, response);
  send(response, { csrfToken: session.csrfToken });
}
export async function registerController(request: Request, response: Response) {
  const { user, recoveryCode } = await registerUser(validate(registerSchema, request.body));
  const session = await issueSession(request, response, user);
  send(response, { user: userDTO(user), csrfToken: session.csrfToken, recoveryCode }, 201);
}
export async function loginController(request: Request, response: Response) {
  const input = validate(loginSchema, request.body), user = await loginUser(input.email, input.password);
  const session = await issueSession(request, response, user);
  send(response, { user: userDTO(user), csrfToken: session.csrfToken });
}
export async function logoutController(_request: Request, response: Response) {
  if (response.locals.session) await Session.deleteOne({ _id: response.locals.session._id });
  clearCookie(response); send(response, { message: 'You have been signed out.' });
}
export async function passwordController(request: Request, response: Response) {
  const input = validate(changePasswordSchema, request.body);
  const user = await changePassword(owner(response), input.currentPassword, input.newPassword);
  const session = await issueSession(request, response, user);
  send(response, { user: userDTO(user), csrfToken: session.csrfToken, message: 'Password changed. Other devices have been signed out.' });
}
export async function recoveryController(request: Request, response: Response) {
  const input = validate(recoverySchema, request.body);
  await resetWithRecovery(input.email, input.recoveryCode, input.newPassword);
  clearCookie(response); send(response, { message: 'Password reset. Sign in and generate a new recovery code in settings.' });
}
export async function recoveryCodeController(request: Request, response: Response) {
  const input = validate(z.object({ currentPassword: z.string().min(1).max(128) }).strict(), request.body);
  send(response, { recoveryCode: await generateRecoveryCode(owner(response), input.currentPassword) });
}
export async function sessionsController(_request: Request, response: Response) {
  const sessions = await Session.find({ userId: owner(response), expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 }).limit(30);
  send(response, sessions.map(session => ({ id: String(session._id), current: String(session._id) === String(response.locals.session._id), userAgent: session.userAgent, createdAt: session.createdAt, expiresAt: session.expiresAt })));
}
export async function revokeController(request: Request, response: Response) {
  const id = request.params.id === 'others' ? null : recordId(request.params.id);
  await Session.deleteMany({ userId: owner(response), _id: id ?? { $ne: response.locals.session._id } });
  if (id === String(response.locals.session._id)) clearCookie(response);
  send(response, { message: 'Sessions signed out.' });
}
