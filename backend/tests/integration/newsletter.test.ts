import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Server } from 'node:http';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';
import { NewsletterSubscriptionModel } from '../../src/modules/newsletter/newsletter.model.js';
import { RateLimitBucket } from '../../src/infrastructure/security/rate-limit.model.js';

let server: Server;
let origin: string;
const databaseName = 'commerce_newsletter_test_' + process.pid;
const headers = {
  Origin: 'http://localhost:3000',
  'X-Requested-With': 'commerce-storefront',
  'Content-Type': 'application/json',
};
const submit = (body: unknown, override: Record<string, string> = {}) =>
  fetch(origin + '/api/v1/newsletter/subscriptions', {
    method: 'POST',
    headers: { ...headers, ...override },
    body: JSON.stringify(body),
  });

before(async () => {
  await mongoose.connect('mongodb://127.0.0.1:27018/' + databaseName);
  await NewsletterSubscriptionModel.init();
  await RateLimitBucket.init();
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
  if (mongoose.connection.name === databaseName)
    await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('records normalized emails with explicit consent and a non-cacheable acknowledgement', async () => {
  const response = await submit({
    email: '  Newsletter@Example.com ',
    consent: true,
  });
  assert.equal(response.status, 202);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const body = await response.json();
  assert.equal(body.meta.requestId, response.headers.get('x-request-id'));
  assert.equal(JSON.stringify(body).includes('newsletter@example.com'), false);
  const record = await NewsletterSubscriptionModel.findOne({
    email: 'newsletter@example.com',
  }).lean();
  assert(record);
  assert.equal(record.status, 'requested');
  assert.equal(record.consentVersion, 'homepage-marketing-v1');
  assert.equal(record.source, 'homepage-footer');
  assert(record.consentedAt instanceof Date);
});

test('rejects invalid addresses, missing/false/string consent, injection objects, and unknown fields', async () => {
  for (const body of [
    { email: 'not-an-email', consent: true },
    { email: 'person@example.com' },
    { email: 'person@example.com', consent: false },
    { email: 'person@example.com', consent: 'true' },
    { email: { $ne: null }, consent: true },
    { email: 'person@example.com', consent: true, status: 'confirmed' },
  ]) {
    const response = await submit(body);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, 'INVALID_SUBSCRIPTION');
  }
  assert.equal(await NewsletterSubscriptionModel.countDocuments(), 1);
});

test('concurrent repeat submissions keep one record and preserve consent timestamps', async () => {
  const before = await NewsletterSubscriptionModel.findOne({
    email: 'newsletter@example.com',
  }).lean();
  const responses = await Promise.all(
    Array.from({ length: 6 }, () =>
      submit({ email: 'NEWSLETTER@example.com', consent: true }),
    ),
  );
  assert(responses.every((response) => response.status === 202));
  assert.equal(await NewsletterSubscriptionModel.countDocuments(), 1);
  const after = await NewsletterSubscriptionModel.findOne({
    email: 'newsletter@example.com',
  }).lean();
  assert.equal(after?.consentedAt.getTime(), before?.consentedAt.getTime());
});

test('refuses another origin or requests without the storefront marker', async () => {
  for (const override of [
    { Origin: 'https://evil.example' },
    { Origin: '' },
    { 'X-Requested-With': '' },
  ]) {
    const response = await submit(
      { email: 'person@example.com', consent: true },
      override,
    );
    assert.equal(response.status, 403);
    assert.equal((await response.json()).error.code, 'ORIGIN_NOT_ALLOWED');
  }
});

test('malformed or oversized JSON returns safe 400/413 errors', async () => {
  const malformed = await fetch(origin + '/api/v1/newsletter/subscriptions', {
    method: 'POST',
    headers,
    body: '{"email":',
  });
  assert.equal(malformed.status, 400);
  assert.equal((await malformed.json()).error.code, 'INVALID_JSON');
  const large = await submit({ email: 'x'.repeat(5000), consent: true });
  assert.equal(large.status, 413);
  const body = await large.json();
  assert.equal(body.error.code, 'PAYLOAD_TOO_LARGE');
  assert.equal(body.error.stack, undefined);
});

test('shared MongoDB rate buckets return Retry-After after the allowed requests', async () => {
  await RateLimitBucket.deleteMany({});
  const remaining = 600000 - (Date.now() % 600000);
  if (remaining < 1500)
    await new Promise((resolve) => setTimeout(resolve, remaining + 25));
  const responses = await Promise.all(
    Array.from({ length: 31 }, () =>
      submit({ email: 'limited@example.com', consent: true }),
    ),
  );
  assert.equal(
    responses.filter((response) => response.status === 202).length,
    30,
  );
  const limited = responses.find((response) => response.status === 429);
  assert(limited);
  assert(Number(limited.headers.get('retry-after')) > 0);
  assert.equal((await limited.json()).error.code, 'RATE_LIMITED');
  assert.equal(await RateLimitBucket.countDocuments(), 1);
});
