import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { AppError } from '../../shared/errors/app-error.js';
import { User, userDTO } from './users.model.js';
import { updateOwnedUser } from './users.repository.js';
import { verifyPassword } from '../auth/password.service.js';
import { notify } from '../notifications/notifications.service.js';
import type { z } from 'zod';
import type { addressSchema, profileSchema } from './users.validation.js';
export async function updateProfile(userId: string, input: z.infer<typeof profileSchema>) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Please sign in.');
  const emailChanged = input.email !== user.email;
  if (emailChanged && (!input.currentPassword || !await verifyPassword(user.passwordHash, input.currentPassword)))
    throw new AppError(400, 'PASSWORD_REQUIRED', 'Enter your current password to change your email.');
  try {
    const changed = await User.findOneAndUpdate({ _id: userId, authVersion: user.authVersion },
      { $set: { name: input.name, email: input.email, phone: input.phone } }, { new: true, runValidators: true });
    if (!changed) throw new AppError(409, 'ACCOUNT_CHANGED', 'Your account changed. Please sign in again.');
    if (emailChanged) await notify(userId, 'Email address changed', 'Your sign-in email was updated. Use your new email the next time you sign in.');
    return userDTO(changed);
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 11000) throw new AppError(409, 'EMAIL_UNAVAILABLE', 'That email cannot be used. Please choose another.');
    throw error;
  }
}
export async function saveAddress(userId: string, input: z.infer<typeof addressSchema>, id?: string) {
  const { isDefault, ...data } = input;
  return updateOwnedUser(userId, user => {
    let address;
    if (id) {
      address = user.addresses.id(id);
      if (!address) throw new AppError(404, 'NOT_FOUND', 'Address not found.');
      address.set(data);
    } else {
      if (user.addresses.length >= 20) throw new AppError(400, 'ADDRESS_LIMIT', 'You can save up to 20 addresses.');
      user.addresses.push(data); address = user.addresses[user.addresses.length - 1]!;
    }
    if (isDefault || !user.defaultAddressId) user.defaultAddressId = address._id;
  });
}
export async function deleteAddress(userId: string, id: string) {
  return updateOwnedUser(userId, user => {
    if (!user.addresses.id(id)) throw new AppError(404, 'NOT_FOUND', 'Address not found.');
    user.addresses.pull({ _id: id });
    if (String(user.defaultAddressId) === id) user.defaultAddressId = user.addresses[0]?._id ?? null;
  });
}
export async function setDefaultAddress(userId: string, id: string) {
  return updateOwnedUser(userId, user => {
    const address = user.addresses.id(id);
    if (!address) throw new AppError(404, 'NOT_FOUND', 'Address not found.');
    user.defaultAddressId = address._id;
  });
}
export function addressDTO(user: { addresses: Iterable<{ _id: unknown; toObject: () => object }>; defaultAddressId?: unknown }) {
  return [...user.addresses].map(address => { const { _id: _unused, ...data } = address.toObject() as { _id: unknown; [key: string]: unknown }; return { ...data, id: String(address._id), isDefault: String(address._id) === String(user.defaultAddressId) }; });
}
export async function saveAvatar(userId: string, value: string | null) {
  if (value === null) { await User.updateOne({ _id: userId }, { $unset: { avatar: 1 }, $set: { avatarVersion: '' } }); return; }
  const match = /^data:image\/(png|jpeg|webp);base64,([a-zA-Z0-9+/=]+)$/.exec(value);
  if (!match || !match[2]) throw new AppError(400, 'INVALID_IMAGE', 'Choose a PNG, JPEG or WebP image.');
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length > 512000) throw new AppError(413, 'IMAGE_TOO_LARGE', 'The prepared image must be smaller than 500 KB.');
  let avatar;
  try {
    const image = sharp(bytes, { limitInputPixels: 16000000, animated: false });
    const metadata = await image.metadata();
    if (!['png', 'jpeg', 'webp'].includes(metadata.format || '')) throw Error('Unsupported format');
    avatar = await image.rotate().resize(256, 256, { fit: 'cover' }).webp({ quality: 85 }).toBuffer();
  } catch { throw new AppError(400, 'INVALID_IMAGE', 'The image could not be read. Choose another image.'); }
  await User.updateOne({ _id: userId }, { $set: { avatar, avatarVersion: randomUUID() } });
}
