import { connectDatabase, disconnectDatabase } from '../src/database/connection.js';
import { Product } from '../src/modules/catalog/catalog.model.js';
try {
  await connectDatabase();
  const result = await Product.updateOne({ slug: 'p3c' }, { $setOnInsert: {
    slug: 'p3c', name: 'Bambu Lab P3C', description: 'Make room for your next project with the Bambu Lab P3C. Availability is confirmed after ordering.',
    image: '/images/navigation/p3c.webp', price: 5500000, currency: 'INR', stock: null, active: true,
  } }, { upsert: true, runValidators: true });
  console.log(result.upsertedCount ? 'P3C created at the user-supplied INR 55,000 price. Stock is on request.' : 'Existing catalog product preserved.');
} finally { await disconnectDatabase(); }
