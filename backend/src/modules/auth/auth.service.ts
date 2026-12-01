import { randomBytes } from 'node:crypto';
import { User } from '../users/users.model.js';
import { Session } from './session.model.js';
import { digest } from './auth.security.js';
import { hashPassword, verifyPassword } from './password.service.js';
import { notify } from '../notifications/notifications.service.js';
import { AppError } from '../../shared/errors/app-error.js';
export async function registerUser(input: { name: string; email: string; password: string }) {
  const recoveryCode = randomBytes(16).toString('hex');
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await User.create({ name: input.name, email: input.email, passwordHash, recoveryHash: digest(recoveryCode) });
    await notify(String(user._id), 'Welcome to Bambu Lab', 'Your account is ready. Add a delivery address and explore your next project.', '/account');
    return { user, recoveryCode };
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 11000)
      throw new AppError(409, 'REGISTRATION_UNAVAILABLE', 'Unable to create an account with these details. Try signing in.');
    throw error;
  }
}
export async function loginUser(email: string, password: string) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const invalid = () => new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect. Please try again later if you have made several attempts.');
  if (user?.lockedUntil && user.lockedUntil.getTime() > Date.now()) throw invalid();
  const valid = await verifyPassword(user?.passwordHash, password);
  if (!user || !valid) {
    if (user) {
      await User.updateOne({ _id: user._id, lockedUntil: { $lte: new Date(), $ne: null } }, { $set: { failedLogins: 0, lockedUntil: null } });
      const failed = await User.findOneAndUpdate({ _id: user._id }, { $inc: { failedLogins: 1 } }, { new: true });
      if (failed && failed.failedLogins >= 10) await User.updateOne({ _id: user._id }, { $set: { lockedUntil: new Date(Date.now() + 900000) } });
    }
    throw invalid();
  }
  await User.updateOne({ _id: user._id }, { $set: { failedLogins: 0, lockedUntil: null } });
  return user;
}
export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !await verifyPassword(user.passwordHash, currentPassword))
    throw new AppError(400, 'PASSWORD_INCORRECT', 'Your current password is incorrect.');
  if (await verifyPassword(user.passwordHash, newPassword)) throw new AppError(400, 'PASSWORD_UNCHANGED', 'Choose a different new password.');
  const passwordHash = await hashPassword(newPassword);
  const updated = await User.findOneAndUpdate({ _id: userId, passwordHash: user.passwordHash },
    { $set: { passwordHash }, $inc: { authVersion: 1 } }, { new: true });
  if (!updated) throw new AppError(409, 'ACCOUNT_CHANGED', 'Your account changed. Please sign in again.');
  await Session.deleteMany({ userId });
  await notify(userId, 'Password changed', 'Your password was changed and previous sessions were signed out.');
  return updated;
}
export async function resetWithRecovery(email: string, recoveryCode: string, newPassword: string) {
  const user = await User.findOne({ email, recoveryHash: digest(recoveryCode.toLowerCase()) }).select('+recoveryHash');
  if (!user) throw new AppError(400, 'RECOVERY_INVALID', 'The email or recovery code is incorrect, or the code has already been used.');
  const passwordHash = await hashPassword(newPassword);
  const updated = await User.findOneAndUpdate({ _id: user._id, recoveryHash: user.recoveryHash },
    { $set: { passwordHash, failedLogins: 0, lockedUntil: null }, $unset: { recoveryHash: 1 }, $inc: { authVersion: 1 } });
  if (!updated) throw new AppError(400, 'RECOVERY_INVALID', 'The recovery code has already been used.');
  await Session.deleteMany({ userId: user._id });
  await notify(String(user._id), 'Password recovered', 'Your password was reset using your recovery code. Generate a new code in account settings.');
}
export async function generateRecoveryCode(userId: string, currentPassword: string) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !await verifyPassword(user.passwordHash, currentPassword)) throw new AppError(400, 'PASSWORD_INCORRECT', 'Your current password is incorrect.');
  const recoveryCode = randomBytes(16).toString('hex');
  await User.updateOne({ _id: userId }, { $set: { recoveryHash: digest(recoveryCode) } });
  await notify(userId, 'Recovery code replaced', 'Your previous recovery code is no longer valid. Store the new code somewhere safe.');
  return recoveryCode;
}
