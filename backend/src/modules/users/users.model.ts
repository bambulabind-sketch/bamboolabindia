import mongoose, { Schema } from 'mongoose';
const address = new Schema({
  label: { type: String, required: true }, fullName: { type: String, required: true },
  phone: { type: String, required: true }, line1: { type: String, required: true }, line2: { type: String, default: '' },
  city: { type: String, required: true }, region: { type: String, required: true },
  postalCode: { type: String, required: true }, country: { type: String, required: true },
});
const schema = new Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, default: '' }, passwordHash: { type: String, required: true, select: false },
  recoveryHash: { type: String, select: false }, role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  authVersion: { type: Number, default: 0 }, failedLogins: { type: Number, default: 0 }, lockedUntil: Date,
  addresses: { type: [address], default: [] }, defaultAddressId: { type: Schema.Types.ObjectId, default: null },
  avatar: { type: Buffer, select: false }, avatarVersion: { type: String, default: '' },
  preferences: { orderUpdates: { type: Boolean, default: true }, marketing: { type: Boolean, default: false } },
}, { timestamps: true, optimisticConcurrency: true });
export const User = mongoose.model('User', schema);
export type UserDocument = mongoose.HydratedDocument<mongoose.InferSchemaType<typeof schema>>;
export function userDTO(user: mongoose.InferSchemaType<typeof schema> & { _id: mongoose.Types.ObjectId }) {
  return { id: String(user._id), name: user.name, email: user.email, phone: user.phone,
    avatarUrl: user.avatarVersion ? '/api/v1/account/avatar?v=' + user.avatarVersion : null,
    preferences: user.preferences, createdAt: user.createdAt };
}
