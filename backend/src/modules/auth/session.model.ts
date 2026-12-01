import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  tokenHash: { type: String, required: true, unique: true }, csrfToken: { type: String, required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', default: null }, authVersion: { type: Number, default: 0 },
  userAgent: { type: String, default: '' }, expiresAt: { type: Date, required: true },
}, { timestamps: true });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
schema.index({ userId: 1 });
export const Session = mongoose.model('Session', schema);
