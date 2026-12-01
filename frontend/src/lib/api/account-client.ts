'use client';
export class ApiError extends Error { constructor(public status: number, public code: string, message: string) { super(message); } }
let csrfToken: string | null = null;
let bootstrap: Promise<string> | null = null;
export function rememberCSRF(value: string | null) { csrfToken = value; }
async function getCSRF() {
  if (csrfToken) return csrfToken;
  if (!bootstrap) bootstrap = fetch('/api/v1/auth/csrf', { credentials: 'same-origin', cache: 'no-store' })
    .then(async response => { const body = await response.json(); if (!response.ok) throw new ApiError(response.status, body.error?.code || 'REQUEST_FAILED', body.error?.message || 'Please try again.'); csrfToken = body.data.csrfToken; return csrfToken!; })
    .finally(() => { bootstrap = null; });
  return bootstrap;
}
export async function api<T>(path: string, options: { method?: string; body?: unknown; headers?: Record<string, string>; signal?: AbortSignal } = {}, retried = false): Promise<T> {
  const method = options.method ?? 'GET';
  const headers: Record<string,string> = { ...options.headers };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (!['GET','HEAD'].includes(method)) headers['X-CSRF-Token'] = await getCSRF();
  const response = await fetch('/api/v1' + path, { method, headers, credentials: 'same-origin', cache: 'no-store',
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }), signal: options.signal ?? AbortSignal.timeout(15000) });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 403 && payload?.error?.code === 'CSRF_INVALID' && !retried) { rememberCSRF(null); return api<T>(path, options, true); }
    if (response.status === 401 && path.startsWith('/account')) window.dispatchEvent(new Event('commerce:unauthorized'));
    throw new ApiError(response.status, payload?.error?.code || 'REQUEST_FAILED', payload?.error?.message || 'Unable to complete the request. Please try again.');
  }
  if (payload?.data?.csrfToken) rememberCSRF(payload.data.csrfToken);
  return payload.data as T;
}
