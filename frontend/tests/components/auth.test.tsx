import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { AuthView } from '@/features/auth/components/auth-view';
import { safeReturnPath } from '@/lib/auth/return-path';
const mocks = vi.hoisted(() => ({ api: vi.fn(), accept: vi.fn(), replace: vi.fn(), refresh: vi.fn(), destination: '/account/checkout' }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace, refresh: mocks.refresh }), useSearchParams: () => new URLSearchParams({ next: mocks.destination }) }));
vi.mock('@/features/auth/hooks/use-auth', () => ({ useAuth: () => ({ accept: mocks.accept }) }));
vi.mock('@/lib/api/account-client', () => ({ api: mocks.api }));
beforeEach(() => { vi.clearAllMocks(); mocks.destination = '/account/checkout'; mocks.api.mockResolvedValue({ user: { id: 'local-user' }, csrfToken: 'local-token', recoveryCode: 'local-code' }); });
it('registers through the local API, uses local policies, and returns to checkout', async () => {
  const user = userEvent.setup(); render(<AuthView mode="register"/>);
  expect(screen.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute('href', '/policies/terms');
  expect(screen.getByRole('link', { name: 'Privacy Notice' })).toHaveAttribute('href', '/policies/privacy');
  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login?next=%2Faccount%2Fcheckout');
  await user.type(screen.getByLabelText('Full name'), 'Local Maker');
  await user.type(screen.getByLabelText('Email address'), 'maker@example.test');
  await user.type(screen.getByPlaceholderText('At least 15 characters'), 'a long local test passphrase');
  await user.type(screen.getByLabelText('Confirm password'), 'a long local test passphrase');
  await user.click(screen.getByRole('checkbox'));
  await user.click(screen.getByRole('button', { name: 'Create account' }));
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith('/account/checkout'));
  expect(mocks.api).toHaveBeenCalledWith('/auth/register', { method: 'POST', body: { name: 'Local Maker', email: 'maker@example.test', password: 'a long local test passphrase', terms: true } });
  expect(mocks.accept).toHaveBeenCalled();
});
it('signs in locally and prevents external return destinations', async () => {
  mocks.destination = 'https://bambulab.com/en';
  const user = userEvent.setup(); render(<AuthView mode="login"/>);
  await user.type(screen.getByLabelText('Email address'), 'maker@example.test');
  await user.type(screen.getByPlaceholderText('Enter your password'), 'a local password');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith('/account'));
  expect(mocks.api).toHaveBeenCalledWith('/auth/login', { method: 'POST', body: { email: 'maker@example.test', password: 'a local password' } });
});
it('keeps API validation errors on the form for retry', async () => {
  mocks.api.mockRejectedValue(new Error('Email or password is incorrect.'));
  const user = userEvent.setup(); render(<AuthView mode="login"/>);
  await user.type(screen.getByLabelText('Email address'), 'maker@example.test');
  await user.type(screen.getByPlaceholderText('Enter your password'), 'wrong');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
  expect(mocks.replace).not.toHaveBeenCalled();
});
it('accepts local continuations and rejects protocol-relative, encoded, and auth-loop destinations', () => {
  expect(safeReturnPath('/products/p3c?from=cart')).toBe('/products/p3c?from=cart');
  for (const value of ['https://bambulab.com', '//bambulab.com', '/\\bambulab.com', '/%5cbambulab.com', '/%2fbambulab.com', '/login', '/register', '/%00bad', '/a/..//bambulab.com', '/%6cogin']) expect(safeReturnPath(value)).toBe('/account');
});
