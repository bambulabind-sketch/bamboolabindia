import mongoose, { Schema } from 'mongoose';

interface RateBucket {
  _id: string;
  count: number;
  expiresAt: Date;
}
const schema = new Schema<RateBucket>(
  {
    _id: { type: String, required: true },
    count: { type: Number, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { versionKey: false },
);
export const RateLimitBucket = mongoose.model<RateBucket>(
  'RateLimitBucket',
  schema,
);
