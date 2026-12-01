/** Accept only this site's page paths, including after URL decoding. */
export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/account';
  try {
    const decoded = decodeURIComponent(value);
    if (/[\\\u0000-\u0020]/.test(decoded) || decoded.startsWith('//')) return '/account';
    const url = new URL(value, 'https://local.invalid');
    if (url.origin !== 'https://local.invalid' || url.pathname.startsWith('//') || /^\/(?:login|register|signup|sign-up|registration|forgot-password|reset-password)(?:\/|$)/.test(decodeURIComponent(url.pathname))) return '/account';
    return url.pathname + url.search + url.hash;
  } catch { return '/account'; }
}
