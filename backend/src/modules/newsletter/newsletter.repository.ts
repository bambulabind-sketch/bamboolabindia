import {
  NewsletterSubscriptionModel,
  type NewsletterSubscription,
} from './newsletter.model.js';

export async function recordSubscription(subscription: NewsletterSubscription) {
  try {
    await NewsletterSubscriptionModel.updateOne(
      { email: subscription.email },
      { $setOnInsert: subscription },
      { upsert: true, runValidators: true },
    );
  } catch (error) {
    // Concurrent signups for the same address are successful, idempotent requests.
    if (
      typeof error !== 'object' ||
      error === null ||
      !('code' in error) ||
      error.code !== 11000
    )
      throw error;
  }
}
