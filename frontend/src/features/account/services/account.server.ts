import 'server-only';
import { cookies, headers } from 'next/headers';
import { safeReturnPath } from '@/lib/auth/return-path';
import { apiOrigin } from '@/lib/api/server-origin';
import { redirect } from 'next/navigation';
import type { AccountUser } from '../types/account.types';
export async function requireAccount() {
  const cookieStore = await cookies();
  const next = safeReturnPath((await headers()).get('x-storefront-path'));
  const login = '/login?next=' + encodeURIComponent(next);
  const name = cookieStore.has('__Host-commerce_session') ? '__Host-commerce_session' : 'commerce_session';
  const value = cookieStore.get(name)?.value;
  if (!value) redirect(login);
  const response = await fetch(apiOrigin + '/api/v1/auth/session',
    { headers: { cookie: name + '=' + value }, cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Your account is temporarily unavailable. Please try again.');
  const result = await response.json() as { data: { user: AccountUser | null } };
  if (!result.data.user) redirect(login);
  return result.data.user;
}
