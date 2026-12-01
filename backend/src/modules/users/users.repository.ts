import { User, type UserDocument } from './users.model.js';
import { AppError } from '../../shared/errors/app-error.js';
export async function updateOwnedUser(id: string, change: (user: UserDocument) => void) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const user = await User.findById(id);
    if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Please sign in again.');
    change(user);
    try { await user.save(); return user; } catch (error) {
      if (!(error instanceof Error) || error.name !== 'VersionError' || attempt === 2) throw error;
    }
  }
  throw new AppError(409, 'ACCOUNT_CHANGED', 'Your account changed. Please reload and try again.');
}
