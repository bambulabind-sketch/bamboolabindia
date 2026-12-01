import mongoose, { Schema } from 'mongoose';

export interface NewsletterSubscription {
  email: string;
  status: 'requested';
  consentedAt: Date;
  consentVersion: string;
  source: 'homepage-footer';
}

const schema = new Schema<NewsletterSubscription>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    status: {
      type: String,
      enum: ['requested'],
      default: 'requested',
      required: true,
    },
    consentedAt: { type: Date, required: true },
    consentVersion: { type: String, required: true },
    source: { type: String, enum: ['homepage-footer'], required: true },
  },
  { timestamps: true, versionKey: false },
);

export const NewsletterSubscriptionModel =
  mongoose.model<NewsletterSubscription>('NewsletterSubscription', schema);
