import {
  connectDatabase,
  disconnectDatabase,
} from '../src/database/connection.js';
import { insertInitialHomepage } from '../src/modules/storefront/storefront.repository.js';
import { homepageSchema } from '../src/modules/storefront/storefront.validation.js';
import { initialHomepage } from './homepage-content.js';
try {
  await connectDatabase();
  const result = await insertInitialHomepage(
    homepageSchema.parse(initialHomepage),
  );
  console.log(
    result.upsertedCount
      ? 'Homepage content created.'
      : 'Homepage already exists; existing edits preserved.',
  );
} finally {
  await disconnectDatabase();
}
