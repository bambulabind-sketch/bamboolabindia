import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  ownerId: { type: Schema.Types.ObjectId, required: true, index: true },
  title: { type: String, required: true }, message: { type: String, required: true },
  href: { type: String, default: '/account' }, read: { type: Boolean, default: false },
}, { timestamps: true });
schema.index({ ownerId: 1, _id: -1 });
export const Notification = mongoose.model('Notification', schema);
