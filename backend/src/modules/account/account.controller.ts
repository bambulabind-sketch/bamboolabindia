import type { Request, Response } from 'express';
import { z } from 'zod';
import { User, userDTO } from '../users/users.model.js';
import { profileSchema, addressSchema, preferencesSchema } from '../users/users.validation.js';
import { updateProfile, saveAddress, deleteAddress, setDefaultAddress, addressDTO, saveAvatar } from '../users/users.service.js';
import { updateOwnedUser } from '../users/users.repository.js';
import { Order } from '../orders/orders.model.js';
import { orderDTO, checkout, cancelOrder } from '../orders/orders.service.js';
import { Product, productDTO } from '../catalog/catalog.model.js';
import { Cart } from '../carts/carts.model.js';
import { getCart, changeCart } from '../carts/carts.service.js';
import { Wishlist } from '../wishlists/wishlists.model.js';
import { Review } from '../reviews/reviews.model.js';
import { Notification } from '../notifications/notifications.model.js';
import { owner } from '../auth/auth.security.js';
import { send } from '../auth/auth.controller.js';
import { validate, recordId, objectId } from '../../shared/http/validation.js';
import { AppError } from '../../shared/errors/app-error.js';
const missing = () => new AppError(404, 'NOT_FOUND', 'Record not found.');
const reviewFields = z.object({ rating: z.number().int().min(1).max(5), title: z.string().trim().min(3).max(100), body: z.string().trim().min(10).max(2000) }).strict();
const reviewDTO = (review: { _id: unknown; orderId: unknown; productId: unknown; productName: string; rating: number; title: string; body: string; createdAt: Date }) => ({
  id: String(review._id), orderId: String(review.orderId), productId: String(review.productId), productName: review.productName, rating: review.rating, title: review.title, body: review.body, createdAt: review.createdAt });
export async function summary(_request: Request, response: Response) {
  const id = owner(response);
  const [orders, wishlist, user, unreadNotifications, recent] = await Promise.all([
    Order.countDocuments({ ownerId: id }), Wishlist.findOne({ ownerId: id }), User.findById(id),
    Notification.countDocuments({ ownerId: id, read: false }), Order.find({ ownerId: id }).sort({ _id: -1 }).limit(4),
  ]);
  send(response, { orders, wishlist: wishlist?.productIds.length ?? 0, addresses: user?.addresses.length ?? 0, unreadNotifications, recentOrders: recent.map(orderDTO) });
}
export async function profile(request: Request, response: Response) {
  send(response, request.method === 'GET' ? userDTO(response.locals.user) : await updateProfile(owner(response), validate(profileSchema, request.body)));
}
export async function avatar(request: Request, response: Response) {
  if (request.method === 'GET') {
    const user = await User.findById(owner(response)).select('+avatar');
    if (!user?.avatar) throw missing();
    response.type('image/webp').set('X-Content-Type-Options', 'nosniff').send(user.avatar); return;
  }
  const input = validate(z.object({ image: z.string().max(700000).nullable() }).strict(), request.body);
  await saveAvatar(owner(response), input.image);
  const user = await User.findById(owner(response));
  send(response, userDTO(user!));
}
export async function addresses(request: Request, response: Response) {
  if (request.method === 'GET') { send(response, addressDTO(response.locals.user)); return; }
  const input = validate(addressSchema, request.body);
  const user = await saveAddress(owner(response), input, request.params.id ? recordId(request.params.id) : undefined);
  send(response, addressDTO(user), request.method === 'POST' ? 201 : 200);
}
export async function removeAddress(request: Request, response: Response) { send(response, addressDTO(await deleteAddress(owner(response), recordId(request.params.id)))); }
export async function defaultAddress(request: Request, response: Response) { send(response, addressDTO(await setDefaultAddress(owner(response), recordId(request.params.id)))); }
export async function preferences(request: Request, response: Response) {
  const input = validate(preferencesSchema, request.body);
  const user = await updateOwnedUser(owner(response), user => { user.preferences = input; });
  send(response, userDTO(user));
}
export async function products(request: Request, response: Response) {
  if (request.params.slug) {
    const slug = validate(z.string().regex(/^[a-z0-9-]{1,90}$/), request.params.slug);
    const product = await Product.findOne({ slug, active: true });
    if (!product) throw missing();
    send(response, productDTO(product)); return;
  }
  send(response, (await Product.find({ active: true }).sort({ _id: -1 }).limit(50)).map(productDTO));
}
export async function wishlist(request: Request, response: Response) {
  const id = owner(response);
  if (request.method === 'POST') {
    const { productId } = validate(z.object({ productId: objectId }).strict(), request.body);
    if (!await Product.exists({ _id: productId, active: true })) throw missing();
    const current = await Wishlist.findOne({ ownerId: id });
    if (current && current.productIds.length >= 100 && !current.productIds.some(value => String(value) === productId)) throw new AppError(400, 'WISHLIST_LIMIT', 'You can save up to 100 products.');
    await Wishlist.updateOne({ ownerId: id }, { $setOnInsert: { ownerId: id }, $addToSet: { productIds: productId } }, { upsert: true });
  }
  if (request.method === 'DELETE') await Wishlist.updateOne({ ownerId: id }, { $pull: { productIds: recordId(request.params.id) } });
  const list = await Wishlist.findOne({ ownerId: id });
  send(response, (await Product.find({ _id: { $in: list?.productIds ?? [] } })).map(productDTO));
}
export async function cart(request: Request, response: Response) {
  if (request.method === 'GET') { send(response, await getCart(owner(response))); return; }
  if (request.method === 'DELETE') { send(response, await changeCart(owner(response), recordId(request.params.id), 0, 'remove')); return; }
  const input = validate(z.object({ productId: objectId, quantity: z.number().int().min(1).max(10) }).strict(), request.body);
  send(response, await changeCart(owner(response), input.productId, input.quantity, request.method === 'POST' ? 'add' : 'set'));
}
export async function placeOrder(request: Request, response: Response) {
  const input = validate(z.object({ addressId: objectId, revision: z.number().int().min(0) }).strict(), request.body);
  const key = validate(z.string().uuid(), request.get('idempotency-key'));
  send(response, orderDTO(await checkout(owner(response), input.addressId, input.revision, key)), 201);
}
export async function orders(request: Request, response: Response) {
  if (request.params.id) {
    const order = await Order.findOne({ _id: recordId(request.params.id), ownerId: owner(response) });
    if (!order) throw missing();
    send(response, orderDTO(order)); return;
  }
  const input = validate(z.object({ cursor: objectId.optional(), status: z.enum(['pending','confirmed','shipped','delivered','cancelled']).optional() }).strict(), request.query);
  const rows = await Order.find({ ownerId: owner(response), ...(input.cursor ? { _id: { $lt: input.cursor } } : {}), ...(input.status ? { status: input.status } : {}) }).sort({ _id: -1 }).limit(21);
  const page = rows.slice(0, 20); send(response, { items: page.map(orderDTO), nextCursor: rows.length > 20 ? String(page[19]!._id) : null });
}
export async function cancel(request: Request, response: Response) { send(response, orderDTO(await cancelOrder(owner(response), recordId(request.params.id)))); }
export async function reviews(request: Request, response: Response) {
  const id = owner(response);
  if (request.method === 'GET') { send(response, (await Review.find({ ownerId: id }).sort({ _id: -1 }).limit(100)).map(reviewDTO)); return; }
  if (request.method === 'DELETE') {
    const result = await Review.deleteOne({ _id: recordId(request.params.id), ownerId: id });
    if (!result.deletedCount) throw missing(); send(response, { message: 'Review removed.' }); return;
  }
  if (request.method === 'PATCH') {
    const input = validate(reviewFields, request.body);
    const review = await Review.findOneAndUpdate({ _id: recordId(request.params.id), ownerId: id }, { $set: input }, { new: true, runValidators: true });
    if (!review) throw missing(); send(response, reviewDTO(review)); return;
  }
  const input = validate(reviewFields.extend({ orderId: objectId, productId: objectId }).strict(), request.body);
  const order = await Order.findOne({ _id: input.orderId, ownerId: id, status: 'delivered', 'lines.productId': input.productId });
  if (!order) throw new AppError(403, 'PURCHASE_REQUIRED', 'Reviews are available after your own order is delivered.');
  try {
    const review = await Review.create({ ...input, ownerId: id, productName: order.lines.find(line => String(line.productId) === input.productId)!.name! });
    send(response, reviewDTO(review), 201);
  } catch (error) {
    if (typeof error === 'object' && error && 'code' in error && error.code === 11000) throw new AppError(409, 'REVIEW_EXISTS', 'You already reviewed this purchase. Edit your existing review instead.');
    throw error;
  }
}
export async function notifications(request: Request, response: Response) {
  const id = owner(response);
  if (request.method === 'PATCH') {
    await Notification.updateMany({ ownerId: id, ...(request.params.id === 'all' ? {} : { _id: recordId(request.params.id) }) }, { $set: { read: true } });
  }
  if (request.method === 'DELETE') await Notification.deleteOne({ ownerId: id, _id: recordId(request.params.id) });
  const input = validate(z.object({ cursor: objectId.optional() }).strict(), request.query);
  const rows = await Notification.find({ ownerId: id, ...(input.cursor ? { _id: { $lt: input.cursor } } : {}) }).sort({ _id: -1 }).limit(31);
  const page = rows.slice(0,30); send(response, { items: page.map(item => ({ id: String(item._id), title: item.title, message: item.message, href: item.href, read: item.read, createdAt: item.createdAt })), nextCursor: rows.length > 30 ? String(page[29]!._id) : null });
}
