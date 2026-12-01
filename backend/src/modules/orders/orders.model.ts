import mongoose, { Schema } from 'mongoose';
const line = new Schema({ productId: { type: Schema.Types.ObjectId, required: true }, name: String, image: String,
  quantity: { type: Number, required: true }, unitPrice: { type: Number, required: true },
  inventoryReserved: { type: Boolean, default: false } }, { _id: false });
const schema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, required: true }, number: { type: String, required: true, unique: true },
  idempotencyKey: { type: String, required: true }, requestFingerprint: { type: String, required: true },
  lines: { type: [line], required: true }, total: { type: Number, required: true },
  currency: { type: String, enum: ['INR'], default: 'INR' },
  address: { type: new Schema({ fullName: String, phone: String, line1: String, line2: String, city: String, region: String, postalCode: String, country: String }, { _id: false }), required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  paymentMethod: { type: String, enum: ['cod'], default: 'cod' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'cancelled'], default: 'unpaid' },
  carrier: String, trackingNumber: String, trackingUrl: String,
}, { timestamps: true });
schema.index({ ownerId: 1, idempotencyKey: 1 }, { unique: true });
schema.index({ ownerId: 1, _id: -1 });
export const Order = mongoose.model('Order', schema);
