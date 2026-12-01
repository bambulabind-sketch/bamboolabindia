export async function requestNewsletterSubscription(
  email: string,
  consent: boolean,
) {
  const response = await fetch('/api/v1/newsletter/subscriptions', {
    method: 'POST',
    credentials: 'omit',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'commerce-storefront',
    },
    body: JSON.stringify({ email, consent }),
    signal: AbortSignal.timeout(10000),
  });
  const body = (await response.json().catch(() => null)) as {
    data?: { message?: string };
    error?: { message?: string };
  } | null;
  if (!response.ok)
    throw new Error(
      body?.error?.message || 'Unable to save your request. Please try again.',
    );
  return body?.data?.message || 'Your subscription request has been saved.';
}
