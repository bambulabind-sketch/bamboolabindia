import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import { Order } from './orders.model.js';
import { Cart } from '../carts/carts.model.js';
import { Product } from '../catalog/catalog.model.js';
import { User } from '../users/users.model.js';
import { Notification } from '../notifications/notifications.model.js';
import { AppError } from '../../shared/errors/app-error.js';
import { digest } from '../auth/auth.security.js';
type OrderDocument = mongoose.HydratedDocument<mongoose.InferSchemaType<typeof Order.schema>>;
export function orderDTO(order: OrderDocument) {
  return { id: String(order._id), number: order.number, lines: order.lines.map(line => ({
    productId: String(line.productId), name: line.name, image: line.image, quantity: line.quantity, unitPrice: line.unitPrice })),
    total: order.total, currency: order.currency, address: { fullName: order.address.fullName, phone: order.address.phone, line1: order.address.line1, line2: order.address.line2, city: order.address.city, region: order.address.region, postalCode: order.address.postalCode, country: order.address.country }, status: order.status,
    paymentMethod: order.paymentMethod, paymentStatus: order.paymentStatus, carrier: order.carrier || null,
    trackingNumber: order.trackingNumber || null, trackingUrl: order.trackingUrl || null, createdAt: order.createdAt };
}
export async function checkout(ownerId: string, addressId: string, revision: number, idempotencyKey: string) {
  const requestFingerprint = digest(JSON.stringify({ addressId, revision }));
  const existing = await Order.findOne({ ownerId, idempotencyKey });
  if (existing) {
    if (existing.requestFingerprint !== requestFingerprint) throw new AppError(409, 'CHECKOUT_KEY_REUSED', 'Start a new checkout after changing your order.');
    return existing;
  }
  const session = await mongoose.startSession();
  let result: OrderDocument | null = null;
  try {
    await session.withTransaction(async () => {
      // A concurrent request may have committed while this transaction was
      // starting or retrying. Read the key in the same snapshot as the cart.
      result = null;
      const committed = await Order.findOne({ ownerId, idempotencyKey }).session(session);
      if (committed) {
        if (committed.requestFingerprint !== requestFingerprint) throw new AppError(409, 'CHECKOUT_KEY_REUSED', 'Start a new checkout after changing your order.');
        result = committed;
        return;
      }
      const user = await User.findById(ownerId).session(session), cart = await Cart.findOne({ ownerId }).session(session);
      const address = user?.addresses.id(addressId);
      if (!address) throw new AppError(400, 'ADDRESS_REQUIRED', 'Choose one of your saved delivery addresses.');
      if (!cart?.lines.length) throw new AppError(400, 'CART_EMPTY', 'Your cart is empty.');
      if (cart.revision !== revision) throw new AppError(409, 'CART_CHANGED', 'Your cart changed. Review it before placing the order.');
      const lines = [];
      let total = 0;
      for (const line of cart.lines) {
        const product = await Product.findOne({ _id: line.productId, active: true }).session(session);
        if (!product) throw new AppError(400, 'PRODUCT_UNAVAILABLE', 'A product in your cart is no longer available.');
        const inventoryReserved = typeof product.stock === 'number';
        if (inventoryReserved) {
          const reserved = await Product.updateOne({ _id: product._id, active: true, stock: { $gte: line.quantity } }, { $inc: { stock: -line.quantity } }, { session });
          if (!reserved.modifiedCount) throw new AppError(409, 'OUT_OF_STOCK', product.name + ' does not have enough stock.');
        }
        total += product.price * line.quantity;
        if (!Number.isSafeInteger(total)) throw new AppError(400, 'TOTAL_INVALID', 'The order total is too large.');
        lines.push({ productId: product._id, name: product.name, image: product.image, quantity: line.quantity, unitPrice: product.price, inventoryReserved });
      }
      const addressSnapshot = { fullName: address.fullName, phone: address.phone, line1: address.line1, line2: address.line2,
        city: address.city, region: address.region, postalCode: address.postalCode, country: address.country };
      const orders = await Order.create([{ ownerId, number: 'BL-' + randomBytes(6).toString('hex').toUpperCase(),
        idempotencyKey, requestFingerprint, lines, total, address: addressSnapshot, status: 'pending', paymentMethod: 'cod', paymentStatus: 'unpaid' }], { session });
      result = orders[0]!;
      const cleared = await Cart.updateOne({ _id: cart._id, revision }, { $set: { lines: [] }, $inc: { revision: 1, __v: 1 } }, { session });
      if (!cleared.modifiedCount) throw new AppError(409, 'CART_CHANGED', 'Your cart changed. Please review it again.');
      if (user?.preferences?.orderUpdates !== false) await Notification.create([{ ownerId, title: 'Order received', message: result.number + ' is pending confirmation. Pay cash on delivery after your order is confirmed.', href: '/account/orders/' + String(result._id) }], { session });
    });
    if (!result) throw new AppError(500, 'CHECKOUT_FAILED', 'Your order could not be placed. Try again with the same checkout.');
    return result;
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 11000) {
      const duplicate = await Order.findOne({ ownerId, idempotencyKey, requestFingerprint });
      if (duplicate) return duplicate;
    }
    if (typeof error === 'object' && error && 'code' in error && error.code === 20)
      throw new AppError(503, 'CHECKOUT_UNAVAILABLE', 'Checkout is temporarily unavailable. Your cart has been saved.');
    throw error;
  } finally { await session.endSession(); }
}
export async function cancelOrder(ownerId: string, id: string) {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({ _id: id, ownerId }).session(session);
      if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found.');
      if (order.status === 'cancelled') return;
      if (!['pending', 'confirmed'].includes(order.status)) throw new AppError(409, 'ORDER_NOT_CANCELLABLE', 'This order can no longer be cancelled.');
      for (const line of order.lines) if (line.inventoryReserved) await Product.updateOne({ _id: line.productId }, { $inc: { stock: line.quantity } }, { session });
      order.status = 'cancelled'; order.paymentStatus = 'cancelled'; await order.save({ session });
      await Notification.create([{ ownerId, title: 'Order cancelled', message: order.number + ' was cancelled.', href: '/account/orders/' + id }], { session });
    });
    return (await Order.findOne({ _id: id, ownerId }))!;
  } finally { await session.endSession(); }
}
