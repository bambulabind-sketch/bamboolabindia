import mongoose from 'mongoose';
import { env } from '../config/env.js';
export async function connectDatabase() {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
    autoIndex: env.NODE_ENV !== 'production',
  });
}
export async function disconnectDatabase() {
  await mongoose.disconnect();
}
