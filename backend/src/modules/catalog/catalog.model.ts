import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  slug: { type: String, unique: true, required: true }, name: { type: String, required: true },
  description: { type: String, required: true }, image: { type: String, required: true },
  category: { type: String, enum: ['3d-printer', 'filament', 'accessories', 'makers-supply', 'spare-parts'], default: '3d-printer' },
  price: { type: Number, min: 1, required: true, validate: Number.isSafeInteger },
  currency: { type: String, enum: ['INR'], default: 'INR' },
  stock: { type: Number, min: 0, default: null, validate: { validator: (value: number | null) => value === null || Number.isSafeInteger(value) } },
  active: { type: Boolean, default: true },
}, { timestamps: true });
export const Product = mongoose.model('Product', schema);
export function productDTO(product: { _id: unknown; slug: string; name: string; description: string; image: string; price: number; currency?: string | null; category?: string | null; stock?: number | null; active?: boolean | null }) {
  return { id: String(product._id), slug: product.slug, name: product.name, description: product.description,
    image: product.image, price: product.price, category: product.category || '3d-printer', currency: product.currency || 'INR', stock: product.stock ?? null,
    available: product.active !== false && (product.stock === null || product.stock === undefined || product.stock > 0) };
}
