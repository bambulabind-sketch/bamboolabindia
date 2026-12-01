import express from 'express';
import mongoose, { Schema } from 'mongoose';
import { z } from 'zod';
import { loadSession, requireCSRF } from '../auth/auth.security.js';
import { emailSchema, nameSchema } from '../auth/auth.validation.js';
import { send } from '../auth/auth.controller.js';
import { validate } from '../../shared/http/validation.js';
import { mongoRateLimit } from '../../middleware/rate-limit.middleware.js';
export const Inquiry = mongoose.model('StorefrontInquiry', new Schema({
  name: { type: String, required: true }, email: { type: String, required: true },
  topic: { type: String, required: true }, message: { type: String, required: true },
  status: { type: String, default: 'received', enum: ['received', 'closed'] },
}, { timestamps: true }));
const inputSchema = z.object({ name: nameSchema, email: emailSchema, message: z.string().trim().min(10).max(4000), topic: z.enum(['support', 'contact-us', 'business', 'dealer', 'careers', 'letsmakeitfund']) }).strict();
export const inquiryRouter = express.Router();
inquiryRouter.post('/', loadSession, requireCSRF, mongoRateLimit('inquiries', 10, 900000), express.json({ limit: '20kb' }), async (request, response) => {
  const inquiry = await Inquiry.create(validate(inputSchema, request.body));
  response.set('Cache-Control', 'no-store');
  send(response, { reference: String(inquiry._id), message: 'Your request has been saved.' }, 201);
});
