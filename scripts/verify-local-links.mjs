import { JSDOM } from 'jsdom';
const origin = process.env.STOREFRONT_TEST_ORIGIN || 'http://localhost:3000';
if (!['localhost', '127.0.0.1'].includes(new URL(origin).hostname)) throw new Error('Use a loopback test storefront.');
const pending = new Set(['/', '/login', '/register', '/signup', '/sign-up', '/registration', '/reset-password', '/forgot-password', '/verify-email', '/cart', '/checkout', '/checkout/return', '/account/addresses', '/account/checkout', '/search?q=P3C']);
const checked = new Set(), failures = [];
const mainHost = /(^|\.)(bambulab\.com|makerworld\.com)$/i;
async function check(path) {
  checked.add(path);
  let url = new URL(path, origin);
  for (let i = 0; i < 6; i++) {
    const result = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(60000) });
    const destination = result.headers.get('location');
    if (destination && result.status >= 300 && result.status < 400) {
      url = new URL(destination, url);
      if (url.origin !== origin) throw new Error(path + ' redirects outside the store to ' + url.origin);
      continue;
    }
    if (!result.ok) throw new Error(path + ' returned ' + result.status);
    if (!result.headers.get('content-type')?.includes('text/html')) return;
    const dom = new JSDOM(await result.text());
    const document = dom.window.document;
    const headings = [...document.querySelectorAll('h1')].map(heading => heading.textContent.trim());
    if (headings.some(heading => heading === 'Page not found.' || heading === 'Something went wrong.' || heading.includes('be right back.'))) throw new Error(path + ' rendered a missing-page or error screen');
    const refresh = document.querySelector('meta[http-equiv="refresh"]')?.getAttribute('content')?.match(/url=(.*)$/i)?.[1];
    if (refresh) {
      const target = new URL(refresh, url);
      if (target.origin !== origin) throw new Error(path + ' has a streamed redirect outside the store');
      if (path.startsWith('/account/') && target.pathname === '/login' && target.searchParams.get('next') !== path) throw new Error(path + ' lost its login continuation');
      pending.add(target.pathname + target.search);
    }
    for (const element of document.querySelectorAll('a[href]')) {
      const href = element.getAttribute('href');
      const target = new URL(href, origin);
      if (mainHost.test(target.hostname)) failures.push(path + ' links to ' + href);
      if (target.origin === origin) pending.add(target.pathname + target.search);
    }
    for (const image of document.querySelectorAll('img[src]')) {
      const src = new URL(image.getAttribute('src'), origin);
      if (src.origin === origin && src.pathname.startsWith('/images/')) pending.add(src.pathname);
    }
    dom.window.close();
    return;
  }
  throw new Error(path + ' exceeded the redirect limit');
}
while ([...pending].some(path => !checked.has(path))) {
  const batch = [...pending].filter(path => !checked.has(path)).slice(0, 3);
  const results = await Promise.allSettled(batch.map(check));
  results.forEach(result => { if (result.status === 'rejected') failures.push(result.reason.message); });
}
console.log('Checked ' + checked.size + ' local destinations and images.');
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log('All returned successful local responses; no Bambu Lab or MakerWorld redirects or navigation links.');
