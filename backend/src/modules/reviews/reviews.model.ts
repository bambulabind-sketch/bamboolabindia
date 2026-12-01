import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, required: true }, orderId: { type: Schema.Types.ObjectId, required: true },
  productId: { type: Schema.Types.ObjectId, required: true }, productName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 }, title: { type: String, required: true }, body: { type: String, required: true },
}, { timestamps: true });
schema.index({ ownerId: 1, orderId: 1, productId: 1 }, { unique: true });
export const Review = mongoose.model('Review', schema);
