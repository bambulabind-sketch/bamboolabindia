import { StorefrontContent } from './storefront.model.js';
import type { HomepageContent } from './storefront.types.js';

export function findHomepage() {
  return StorefrontContent.findOne({ key: 'homepage' })
    .select('-_id -createdAt -updatedAt')
    .lean()
    .exec();
}
export function insertInitialHomepage(content: HomepageContent) {
  return StorefrontContent.updateOne(
    { key: 'homepage' },
    { $setOnInsert: content },
    { upsert: true, runValidators: true },
  );
}
