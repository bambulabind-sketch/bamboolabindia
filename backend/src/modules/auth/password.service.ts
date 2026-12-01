import argon2 from 'argon2';
import { AppError } from '../../shared/errors/app-error.js';
const parameters = { type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 1 } as const;
let running = 0;
async function limited<T>(work: () => Promise<T>) {
  if (running >= 4) throw new AppError(429, 'AUTH_BUSY', 'Please wait a moment and try again.');
  running++;
  try { return await work(); } finally { running--; }
}
export const hashPassword = (password: string) => limited(() => argon2.hash(password, parameters));
const dummyHash = argon2.hash('A dummy password that is never used to sign in.', parameters);
export async function verifyPassword(hash: string | undefined | null, password: string) {
  const valid = await limited(() => argon2.verify(hash || awaitableDummy, password));
  return Boolean(hash && valid);
}
let awaitableDummy = '';
awaitableDummy = await dummyHash;
