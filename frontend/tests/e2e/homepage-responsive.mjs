import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const origin = process.env.STOREFRONT_TEST_ORIGIN || 'http://localhost:3000';
assert(
  ['localhost', '127.0.0.1'].includes(new URL(origin).hostname),
  'Use a local test storefront.',
);
const widths = [
  280, 320, 360, 375, 390, 414, 430, 639, 640, 767, 768, 820, 899, 900, 1023,
  1024, 1179, 1180, 1199, 1200, 1279, 1280, 1366, 1440, 1536, 1920, 2560,
];
const output = resolve('test-results/homepage-responsive');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.BROWSER_EXECUTABLE
    ? { executablePath: process.env.BROWSER_EXECUTABLE }
    : { channel: 'chrome' }),
});
const context = await browser.newContext({
  reducedMotion: 'reduce',
  viewport: { width: 1440, height: 900 },
});
await context.addInitScript(() =>
  localStorage.setItem(
    'commerce-cookie-preferences-v1',
    JSON.stringify({ essential: true, externalMedia: false }),
  ),
);
// This layout test never needs to load an external video or visit a third party.
await context.route('https://www.youtube-nocookie.com/**', (route) =>
  route.abort(),
);
const page = await context.newPage();
const errors = [],
  results = [];
page.on('pageerror', (error) => errors.push(error.message));

async function check(state) {
  await page.evaluate(
    () =>
      new Promise((resolveFrame) =>
        requestAnimationFrame(() => requestAnimationFrame(resolveFrame)),
      ),
  );
  const measurement = await page.evaluate(() => {
    const html = document.documentElement,
      body = document.body;
    const saved = [html.getAttribute('style'), body.getAttribute('style')];
    const rootOverflow = [
      getComputedStyle(html).overflowX,
      getComputedStyle(body).overflowX,
    ];
    // Expose real geometry even while an existing menu/dialog locks body scroll.
    // This also prevents a future blanket overflow-x fix from passing the test.
    html.style.setProperty('overflow-x', 'visible', 'important');
    body.style.setProperty('overflow-x', 'visible', 'important');
    try {
      const viewport = html.clientWidth;
      const describe = (element, rect) => ({
        tag: element.tagName,
        className:
          typeof element.className === 'string' ? element.className : '',
        text: element.textContent?.trim().slice(0, 85),
        left: rect.left,
        right: rect.right,
        width: rect.width,
      });
      const offenders = [],
        scrollContainers = [];
      for (const element of body.querySelectorAll('*')) {
        const rect = element.getBoundingClientRect(),
          style = getComputedStyle(element);
        if (
          !rect.width ||
          !rect.height ||
          style.display === 'none' ||
          style.visibility === 'hidden' ||
          Number(style.opacity) === 0 ||
          style.clip !== 'auto' ||
          style.clipPath !== 'none'
        )
          continue;
        let hidden = false,
          clipped = false;
        for (
          let ancestor = element.parentElement;
          ancestor && ancestor !== body;
          ancestor = ancestor.parentElement
        ) {
          const parentStyle = getComputedStyle(ancestor),
            box = ancestor.getBoundingClientRect();
          if (
            parentStyle.display === 'none' ||
            parentStyle.visibility === 'hidden' ||
            Number(parentStyle.opacity) === 0
          ) {
            hidden = true;
            break;
          }
          // Intentional hero crops and clipped two-line titles are not visible overflow.
          if (
            ['hidden', 'clip', 'auto', 'scroll'].includes(
              parentStyle.overflowX,
            ) &&
            box.left >= -0.5 &&
            box.right <= viewport + 0.5
          )
            clipped = true;
        }
        if (hidden) continue;
        if (!clipped && (rect.left < -0.5 || rect.right > viewport + 0.5))
          offenders.push(describe(element, rect));
        if (
          ['auto', 'scroll'].includes(style.overflowX) &&
          element.scrollWidth > element.clientWidth + 1
        )
          scrollContainers.push({
            ...describe(element, rect),
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
          });
      }
      window.scrollTo(100000, window.scrollY);
      const horizontalScroll = window.scrollX;
      window.scrollTo(0, window.scrollY);
      const sections = [
        ...document.querySelectorAll(
          'body > header, main > section, body > footer',
        ),
      ].map((element) => describe(element, element.getBoundingClientRect()));
      return {
        width: innerWidth,
        viewport,
        scrollWidth: html.scrollWidth,
        bodyScrollWidth: body.scrollWidth,
        horizontalScroll,
        rootOverflow,
        sections,
        offenders,
        scrollContainers,
      };
    } finally {
      [html, body].forEach((element, index) =>
        saved[index] === null
          ? element.removeAttribute('style')
          : element.setAttribute('style', saved[index]),
      );
    }
  });
  const result = { state, ...measurement };
  results.push(result);
  assert(
    measurement.scrollWidth <= measurement.viewport,
    JSON.stringify(result),
  );
  assert(
    measurement.bodyScrollWidth <= measurement.viewport,
    JSON.stringify(result),
  );
  assert.equal(measurement.horizontalScroll, 0, JSON.stringify(result));
  assert.equal(measurement.offenders.length, 0, JSON.stringify(result));
  assert.equal(measurement.scrollContainers.length, 0, JSON.stringify(result));
  if (state === 'all sections')
    assert(
      !measurement.rootOverflow.some(
        (value) => value === 'hidden' || value === 'clip',
      ),
      'Page-level overflow suppression is not allowed.',
    );
}

try {
  const response = await page.goto(origin, { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200);
  await page
    .getByRole('heading', { name: 'Awards & Reviews', exact: true })
    .waitFor();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const section of await page.locator('main > section, footer').all()) {
      await section.scrollIntoViewIfNeeded();
      await section
        .locator('img')
        .evaluateAll((images) =>
          Promise.all(images.map((image) => image.decode().catch(() => {}))),
        );
    }
    await check('all sections');

    for (const dot of await page
      .getByRole('group', { name: 'Choose a slide' })
      .getByRole('button')
      .all()) {
      await dot.click();
      await check('hero: ' + (await dot.getAttribute('aria-label')));
    }

    const next = page.getByRole('button', {
      name: 'Next review videos',
      exact: true,
    });
    await page
      .getByRole('button', { name: 'Show video page 1', exact: true })
      .click();
    let reviewPage = 1;
    await check('review page ' + reviewPage);
    while (await next.isEnabled()) {
      await next.click();
      await check('review page ' + ++reviewPage);
    }

    await page.getByRole('button', { name: 'Open help', exact: true }).click();
    await check('help panel');
    await page
      .getByRole('button', { name: 'Close support', exact: true })
      .click();

    await page
      .getByRole('button', { name: 'Cookie Settings', exact: true })
      .click();
    await page
      .getByRole('dialog', { name: 'Cookie settings', exact: true })
      .waitFor();
    await check('cookie preferences');
    await page
      .getByRole('button', { name: 'Close cookie settings', exact: true })
      .click();

    await page
      .getByRole('button', { name: /^Play / })
      .first()
      .click();
    await page.getByRole('dialog').waitFor();
    await check('video dialog');
    await page
      .getByRole('button', { name: 'Close video', exact: true })
      .click();

    if (width < 1180) {
      await page
        .getByRole('button', { name: 'Open navigation', exact: true })
        .click();
      await check('mobile navigation');
      const nav = page.getByRole('navigation', {
        name: 'Mobile navigation',
        exact: true,
      });
      for (const trigger of await nav.getByRole('button').all()) {
        await trigger.click();
        assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
        await check('mobile menu: ' + (await trigger.textContent()));
        await trigger.click();
      }
      await page.keyboard.press('Escape');
    } else {
      const nav = page.getByRole('navigation', {
        name: 'Main navigation',
        exact: true,
      });
      for (const trigger of await nav.getByRole('button').all()) {
        await trigger.click();
        assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
        await check('desktop menu: ' + (await trigger.textContent()));
        await page.keyboard.press('Escape');
      }
    }
    await check('controls closed');
    if ([390, 768, 1440].includes(width)) {
      await page
        .getByRole('button', { name: 'Show video page 1', exact: true })
        .click();
      await page
        .getByRole('group', { name: 'Choose a slide' })
        .getByRole('button')
        .first()
        .click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: resolve(output, `homepage-${width}.png`),
        fullPage: true,
      });
    }
    console.log(
      `${width}px: no horizontal overflow in any tested section or interaction`,
    );
  }
  assert.deepEqual(errors, [], 'No browser runtime errors');
  console.log(
    `Passed ${results.length} layout checks across ${widths.length} viewport widths.`,
  );
} finally {
  await writeFile(
    resolve(output, 'results.json'),
    JSON.stringify(
      { origin, widths, browser: browser.version(), errors, results },
      null,
      2,
    ),
  );
  await browser.close();
}
