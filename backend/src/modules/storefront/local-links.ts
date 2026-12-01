/** Translate legacy CMS destinations without modifying stored copy or assets. */
export function localStorefrontHref(value: string): string | null {
  if (!value || /[\\\s\u0000-\u001f]/.test(value) || /%(?:2f|5c|0[0-9a-f]|1[0-9a-f])/i.test(value)) return null;
  let url: URL;
  try { url = new URL(value, 'https://local.invalid'); } catch { return null; }
  if (url.username || url.password || url.port) return null;
  const local = value.startsWith('/') && !value.startsWith('//');
  if (!local && url.protocol !== 'https:') return null;
  const host = url.hostname;
  const allowed = ['bambulab.com', 'www.bambulab.com', 'store.bambulab.com', 'wiki.bambulab.com', 'forum.bambulab.com', 'blog.bambulab.com', 'status.bambulab.com', 'makerworld.com'];
  if (!local && !allowed.includes(host)) return null;
  let path = url.pathname.replace(/^\/en(?:-in)?(?=\/|$)/, '') || '/';
  if (host === 'wiki.bambulab.com') path = '/academy';
  if (host === 'forum.bambulab.com' || host === 'makerworld.com') path = '/community';
  if (host === 'blog.bambulab.com') path = '/blog';
  if (host === 'status.bambulab.com') path = '/status';
  if (host === 'store.bambulab.com' && path === '/') path = '/products';
  path = path.replace(/^\/collections\//, '/categories/');
  const aliases: Record<string, string> = { '/account/login': '/login', '/account/register': '/register', '/signup': '/register', '/sign-up': '/register', '/registration': '/register' };
  path = aliases[path] ?? path;
  if (/^\/(p3c|h3c|h2d|x2d|p2s|p1|p1s|a2l|a1|a1-mini|x1|h2d-pro|x1e|fleet-hub)$/.test(path)) path = '/products' + path;
  return path.startsWith('//') ? null : path + url.search + url.hash;
}
