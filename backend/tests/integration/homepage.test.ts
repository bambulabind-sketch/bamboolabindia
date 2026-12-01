import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Server } from 'node:http';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';
import { StorefrontContent } from '../../src/modules/storefront/storefront.model.js';
import { insertInitialHomepage } from '../../src/modules/storefront/storefront.repository.js';
import { homepageSchema } from '../../src/modules/storefront/storefront.validation.js';
import { initialHomepage } from '../../scripts/homepage-content.js';
let server: Server;
let origin: string;
const testUri =
  'mongodb://127.0.0.1:27018/commerce_homepage_test_' + process.pid;
before(async () => {
  // An explicit new local test database; never inherit a potentially live URI.
  await mongoose.connect(testUri);
  await StorefrontContent.init();
  await insertInitialHomepage(homepageSchema.parse(initialHomepage));
  await new Promise<void>((resolve) => {
    server = createApp().listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  assert(address && typeof address !== 'string');
  origin = 'http://127.0.0.1:' + address.port;
});
after(async () => {
  if (server)
    await new Promise<void>((resolve) => server.close(() => resolve()));
  if (mongoose.connection.name === 'commerce_homepage_test_' + process.pid)
    await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
test('homepage returns MongoDB content, safe DTOs, cache policy and correlation IDs', async () => {
  const response = await fetch(origin + '/api/v1/storefront/homepage');
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.data.slides.length, 4);
  assert.equal(body.data.navigation.length, 8);
  const products = body.data.navigation.find(
    (item: { id: string }) => item.id === 'products',
  );
  assert.equal(products.layout, 'products');
  assert.equal(products.children.length, 10);
  assert.equal(products.children[0].image, '/images/navigation/p3c.webp');
  assert.equal(products.actions[1].label, 'Compare Models');
  const explore = body.data.navigation.find(
    (item: { id: string }) => item.id === 'explore',
  );
  assert.equal(explore.layout, 'editorial');
  assert.equal(
    explore.children.filter(
      (link: { group: string }) => link.group === 'Company',
    ).length,
    4,
  );
  assert.equal(body.data._id, undefined);
  assert.equal(body.meta.requestId, response.headers.get('x-request-id'));
  assert.match(response.headers.get('cache-control')!, /max-age=30/);
  assert.equal(response.headers.get('x-powered-by'), null);
});
test('database edits reach the API and repeated seeding preserves edits', async () => {
  await StorefrontContent.updateOne(
    { key: 'homepage' },
    { $set: { 'slides.0.title': 'An edited homepage title' } },
  );
  await insertInitialHomepage(initialHomepage);
  const body = await (
    await fetch(origin + '/api/v1/storefront/homepage')
  ).json();
  assert.equal(body.data.slides[0].title, 'An edited homepage title');
  assert.equal(await StorefrontContent.countDocuments(), 1);
});
test('missing content returns a safe non-cacheable 503 rather than fake fallback content', async () => {
  await StorefrontContent.deleteOne({ key: 'homepage' });
  const response = await fetch(origin + '/api/v1/storefront/homepage');
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const body = await response.json();
  assert.equal(body.error.code, 'CONTENT_NOT_CONFIGURED');
  assert.equal(body.error.stack, undefined);
  await insertInitialHomepage(initialHomepage);
});

test('legacy database links become local without overwriting content or assets', async () => {
  await StorefrontContent.updateOne({ key: 'homepage' }, { $set: {
    'navigation.0.href': 'https://store.bambulab.com/collections/3d-printer',
    'navigation.0.children.0.href': 'https://bambulab.com/en/p3c',
    'navigation.0.actions.1.href': 'https://bambulab.com/en/compare',
    'slides.0.buyHref': 'https://store.bambulab.com/search?q=R1',
    'slides.0.learnHref': 'https://bambulab.com/en/p1s',
  } });
  const { data } = await (await fetch(origin + '/api/v1/storefront/homepage')).json();
  assert.equal(data.navigation[0].href, '/categories/3d-printer');
  assert.equal(data.navigation[0].children[0].href, '/products/p3c');
  assert.equal(data.navigation[0].actions[1].href, '/compare');
  assert.equal(data.slides[0].buyHref, '/search?q=R1');
  assert.equal(data.slides[0].learnHref, '/products/p1s');
  for (const item of data.navigation) {
    for (const link of [item, ...(item.children || []), ...(item.actions || [])]) assert.match(link.href, /^\/(?!\/)/);
  }
  const stored = await StorefrontContent.findOne({ key: 'homepage' }).lean();
  assert.equal(stored!.navigation[0]!.children![0]!.href, 'https://bambulab.com/en/p3c');
  assert.equal(data.slides[0].image, initialHomepage.slides[0]!.image);
});
test('unknown API routes and health endpoints return the expected status', async () => {
  assert.equal((await fetch(origin + '/health/live')).status, 200);
  assert.equal((await fetch(origin + '/health/ready')).status, 200);
  const response = await fetch(origin + '/api/v1/unknown');
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, 'NOT_FOUND');
});
test('unsafe links, unapproved assets and duplicate IDs are rejected', () => {
  for (const href of [
    'javascript:alert(1)',
    'https://evil.example',
    'https://user:secret@bambulab.com/en',
    '//evil.example',
    '/\\evil.example',
    '/%5cevil.example',
    '/a/..//evil.example',
    'https://bambulab.com/en//evil.example',
    'https://bambulab.com.evil.example/en',
  ]) {
    const value = structuredClone(initialHomepage);
    value.slides[0]!.buyHref = href;
    assert.equal(homepageSchema.safeParse(value).success, false);
  }
  const value = structuredClone(initialHomepage);
  value.navigation[0]!.children![0]!.image = '/private/secret.jpg';
  assert.equal(homepageSchema.safeParse(value).success, false);
  value.navigation[0]!.children![0]!.image =
    initialHomepage.navigation[0]!.children![0]!.image;
  value.navigation[0]!.actions![0]!.href = 'https://evil.example';
  assert.equal(homepageSchema.safeParse(value).success, false);
  value.navigation[0]!.actions![0]!.href =
    initialHomepage.navigation[0]!.actions![0]!.href;
  value.slides[0]!.image = '/private/secret.jpg';
  assert.equal(homepageSchema.safeParse(value).success, false);
  value.slides[0]!.image = initialHomepage.slides[0]!.image;
  value.slides[1]!.id = value.slides[0]!.id;
  assert.equal(homepageSchema.safeParse(value).success, false);
});
