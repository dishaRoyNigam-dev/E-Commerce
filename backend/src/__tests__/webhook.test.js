import request from 'supertest';
import crypto from 'crypto';
import app from '../app.js';
import WebhookEvent from '../models/WebhookEvent.js';

describe('Razorpay Webhook', () => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  const generateSignature = (body) =>
    crypto.createHmac('sha256', webhookSecret).update(body).digest('hex');

  test('POST /api/payments/webhook — rejects invalid signature', async () => {
    const payload = JSON.stringify({ event: 'payment.captured' });

    const res = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'invalid_signature')
      .send(payload);

    expect(res.status).toBe(400);
  });

  test('POST /api/payments/webhook — accepts valid signature and processes idempotently', async () => {
    const eventId = 'evt_test_' + Date.now();
    const payload = JSON.stringify({
      id: eventId,
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_test_123',
            order_id: 'order_nonexistent_xyz', // no matching order in DB — safe
          },
        },
      },
    });

    const signature = generateSignature(payload);

    // First call — should succeed
    const res1 = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', signature)
      .send(payload);

    expect(res1.status).toBe(200);
    expect(res1.body.success).toBe(true);

    // Verify event was logged
    const event = await WebhookEvent.findOne({ eventId });
    expect(event).not.toBeNull();

    // Second call (same eventId) — should be idempotent
    const res2 = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', signature)
      .send(payload);

    expect(res2.status).toBe(200);
    expect(res2.body.message).toMatch(/already processed/i);
  });
});