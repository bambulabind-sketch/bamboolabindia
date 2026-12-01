import mongoose, { Schema } from 'mongoose';
import type { HomepageContent } from './storefront.types.js';

const link = new Schema(
  {
    label: { type: String, required: true },
    href: { type: String, required: true },
    description: String,
    image: String,
    cta: String,
    group: String,
  },
  { _id: false },
);
const navigation = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    href: { type: String, required: true },
    children: [link],
    layout: {
      type: String,
      enum: ['products', 'features', 'editorial', 'links'],
    },
    sectionTitle: String,
    actions: [link],
  },
  { _id: false },
);
const slide = new Schema(
  {
    id: { type: String, required: true },
    eyebrow: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    image: { type: String, required: true },
    imageAlt: { type: String, required: true },
    theme: { type: String, enum: ['light', 'dark'], required: true },
    position: { type: String, required: true },
    buyHref: { type: String, required: true },
    learnHref: { type: String, required: true },
  },
  { _id: false },
);
const schema = new Schema<HomepageContent>(
  {
    key: { type: String, required: true, unique: true, immutable: true },
    navigation: { type: [navigation], required: true },
    slides: { type: [slide], required: true },
  },
  { timestamps: true, versionKey: false },
);
export const StorefrontContent = mongoose.model<HomepageContent>(
  'StorefrontContent',
  schema,
);
