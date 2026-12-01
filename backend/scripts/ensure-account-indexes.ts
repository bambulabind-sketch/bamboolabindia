import { connectDatabase, disconnectDatabase } from '../src/database/connection.js';
import { User } from '../src/modules/users/users.model.js';
import { Session } from '../src/modules/auth/session.model.js';
import { Product } from '../src/modules/catalog/catalog.model.js';
import { Cart } from '../src/modules/carts/carts.model.js';
import { Wishlist } from '../src/modules/wishlists/wishlists.model.js';
import { Order } from '../src/modules/orders/orders.model.js';
import { Review } from '../src/modules/reviews/reviews.model.js';
import { Notification } from '../src/modules/notifications/notifications.model.js';
try { await connectDatabase(); for (const model of [User, Session, Product, Cart, Wishlist, Order, Review, Notification]) await model.createIndexes(); console.log('Account, session, catalog and order indexes are ready.'); }
finally { await disconnectDatabase(); }
