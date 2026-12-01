import { recordSubscription } from './newsletter.repository.js';
import type { SubscriptionInput } from './newsletter.validation.js';

export async function requestSubscription(input: SubscriptionInput) {
  await recordSubscription({
    email: input.email,
    status: 'requested',
    consentedAt: new Date(),
    consentVersion: 'homepage-marketing-v1',
    source: 'homepage-footer',
  });
  // The same acknowledgement avoids exposing whether an address already exists.
  return { message: 'Thanks! Your subscription request has been saved.' };
}
