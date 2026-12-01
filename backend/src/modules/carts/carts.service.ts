import { Cart } from './carts.model.js';
import { Product, productDTO } from '../catalog/catalog.model.js';
import { AppError } from '../../shared/errors/app-error.js';
async function cartFor(ownerId: string) {
  let cart = await Cart.findOne({ ownerId });
  if (!cart) {
    try { cart = await Cart.create({ ownerId }); }
    catch (error) { if (typeof error === 'object' && error && 'code' in error && error.code === 11000) cart = await Cart.findOne({ ownerId }); else throw error; }
  }
  if (!cart) throw new AppError(409, 'CART_CHANGED', 'Please reload your cart.');
  return cart;
}
export async function getCart(ownerId: string) {
  const cart = await cartFor(ownerId);
  const products = await Product.find({ _id: { $in: cart.lines.map(line => line.productId) } });
  const lines = cart.lines.map(line => {
    const product = products.find(item => String(item._id) === String(line.productId));
    return product ? { product: productDTO(product), quantity: line.quantity, lineTotal: product.price * line.quantity } : { product: { id: String(line.productId), name: 'Product no longer available', slug: '', image: '', price: 0, currency: 'INR', available: false, stock: 0 }, quantity: line.quantity, lineTotal: 0 };
  });
  return { lines, revision: cart.revision, total: lines.reduce((sum, line) => sum + line.lineTotal, 0), currency: 'INR' };
}
export async function changeCart(ownerId: string, productId: string, quantity: number, mode: 'add' | 'set' | 'remove') {
  for (let attempt = 0; attempt < 4; attempt++) {
    const cart = await cartFor(ownerId);
    const line = cart.lines.find(item => String(item.productId) === productId);
    if (mode === 'remove') cart.lines.pull({ productId });
    else {
      const product = await Product.findOne({ _id: productId, active: true });
      if (!product) throw new AppError(404, 'PRODUCT_UNAVAILABLE', 'This product is not available.');
      const nextQuantity = mode === 'add' ? (line?.quantity ?? 0) + quantity : quantity;
      if (nextQuantity > 10 || (typeof product.stock === 'number' && product.stock < nextQuantity))
        throw new AppError(400, 'QUANTITY_UNAVAILABLE', 'That quantity is not available. You can order at most 10 per product.');
      if (line) line.quantity = nextQuantity;
      else {
        if (mode === 'set') throw new AppError(404, 'NOT_FOUND', 'Cart item not found.');
        if (cart.lines.length >= 30) throw new AppError(400, 'CART_LIMIT', 'Your cart can contain up to 30 products.');
        cart.lines.push({ productId: product._id, quantity: nextQuantity });
      }
    }
    cart.revision++;
    try { await cart.save(); return getCart(ownerId); }
    catch (error) { if (!(error instanceof Error) || error.name !== 'VersionError' || attempt === 3) throw error; }
  }
  throw new AppError(409, 'CART_CHANGED', 'Your cart changed. Please reload it.');
}
