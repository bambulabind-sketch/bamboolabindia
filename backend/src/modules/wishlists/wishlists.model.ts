import mongoose, { Schema } from 'mongoose';
const schema = new Schema({ ownerId: { type: Schema.Types.ObjectId, required: true, unique: true },
  productIds: { type: [Schema.Types.ObjectId], default: [] } }, { timestamps: true });
export const Wishlist = mongoose.model('Wishlist', schema);
