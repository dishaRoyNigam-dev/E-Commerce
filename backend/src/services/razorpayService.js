import Razorpay from 'razorpay';
import crypto from 'crypto';
import env from '../config/env.js';

const razorpay = new Razorpay({
  key_id: env.RAZORPAY.keyId,
  key_secret: env.RAZORPAY.keySecret,
});

export const createRazorpayOrder = async ({ amount, receipt, notes = {} }) => {
  const order = await razorpay.orders.create({
    amount: Math.round(amount * 100), // paise mein
    currency: 'INR',
    receipt,
    notes,
  });
  return order;
};

// Verify frontend callback signature
export const verifyPaymentSignature = ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto
    .createHmac('sha256', env.RAZORPAY.keySecret)
    .update(body)
    .digest('hex');
  return expected === razorpaySignature;
};

// Verify webhook signature (different secret)
export const verifyWebhookSignature = (rawBody, signature) => {
  const expected = crypto
    .createHmac('sha256', env.RAZORPAY.webhookSecret)
    .update(rawBody)
    .digest('hex');
  // timing-safe compare
  const a = Buffer.from(expected);
  const b = Buffer.from(signature || '');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};