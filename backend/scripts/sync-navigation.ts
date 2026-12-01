import {
  connectDatabase,
  disconnectDatabase,
} from '../src/database/connection.js';
import { StorefrontContent } from '../src/modules/storefront/storefront.model.js';
import { homepageSchema } from '../src/modules/storefront/storefront.validation.js';
import { initialHomepage } from './homepage-content.js';

try {
  await connectDatabase();
  const { navigation } = homepageSchema.parse(initialHomepage);
  const result = await StorefrontContent.updateOne(
    { key: 'homepage' },
    { $set: { navigation } },
    { runValidators: true },
  );
  if (!result.matchedCount)
    throw new Error('Seed the homepage before syncing navigation.');
  console.log(
    'Homepage navigation updated; slides and other content preserved.',
  );
} finally {
  await disconnectDatabase();
}
