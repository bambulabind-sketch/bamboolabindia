import {
  connectDatabase,
  disconnectDatabase,
} from '../src/database/connection.js';
import { NewsletterSubscriptionModel } from '../src/modules/newsletter/newsletter.model.js';
import { RateLimitBucket } from '../src/infrastructure/security/rate-limit.model.js';

try {
  await connectDatabase();
  await NewsletterSubscriptionModel.createIndexes();
  await RateLimitBucket.createIndexes();
  console.log('Newsletter uniqueness and rate-limit expiry indexes are ready.');
} finally {
  await disconnectDatabase();
}
