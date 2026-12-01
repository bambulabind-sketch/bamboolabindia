import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, required: true, unique: true },
  lines: { type: [new Schema({ productId: { type: Schema.Types.ObjectId, required: true }, quantity: { type: Number, required: true, min: 1, max: 10 } }, { _id: false })], default: [] },
  revision: { type: Number, default: 0 },
}, { timestamps: true, optimisticConcurrency: true });
export const Cart = mongoose.model('Cart', schema);
