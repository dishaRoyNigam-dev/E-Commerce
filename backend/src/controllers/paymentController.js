import Order from '../models/Order.js';
import Product from '../models/Product.js';
import WebhookEvent from '../models/WebhookEvent.js';
import ApiError from '../utils/ApiError.js';
import catchAsync from '../utils/catchAsync.js';
import {
  createRazorpayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../services/razorpayService.js';

// POST /api/payments/create-razorpay-order
// Called from frontend before opening Razorpay checkout
export const createRazorpayOrderForOrder = catchAsync(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not your order');
  }
  if (order.paymentStatus === 'paid') {
    throw new ApiError(400, 'Order already paid');
  }

  const rzpOrder = await createRazorpayOrder({
    amount: order.total,
    receipt: `order_${order._id}`,
    notes: { orderId: order._id.toString() },
  });

  order.razorpayOrderId = rzpOrder.id;
  await order.save();

  res.json({
    success: true,
    data: {
      orderId: order._id,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      orderSummary: {
        total: order.total,
        items: order.items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      },
    },
  });
});

// POST /api/payments/verify
// Called from frontend after Razorpay checkout success
export const verifyPayment = catchAsync(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.userId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not your order');
  }
  if (order.paymentStatus === 'paid') {
    return res.json({ success: true, data: order, message: 'Already verified' });
  }

  const valid = verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!valid) throw new ApiError(400, 'Invalid payment signature');

  // Decrement stock atomically (prevent overselling)
  for (const item of order.items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.productId, stock: { $gte: item.qty } },
      { $inc: { stock: -item.qty } },
      { new: true }
    );
    if (!updated) {
      // Rollback previous decrements? Mark payment as failed
      order.paymentStatus = 'failed';
      await order.save();
      throw new ApiError(400, `Out of stock during checkout: ${item.name}. Contact support.`);
    }
  }

  order.paymentStatus = 'paid';
  order.status = 'confirmed';
  order.razorpayPaymentId = razorpayPaymentId;
  order.razorpaySignature = razorpaySignature;
  order.paidAt = new Date();
  await order.save();

  res.json({ success: true, data: order });
});

// POST /api/payments/webhook  — raw body (bypass JSON parser)
export const razorpayWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.body; // Buffer (see app.js raw middleware)

    if (!verifyWebhookSignature(rawBody, signature)) {
      console.warn('⚠️ Webhook: invalid signature');
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }

    const event = JSON.parse(rawBody.toString());
    const eventId = event.id || event.event_id || `evt_${Date.now()}`;

    // Idempotency — skip if already processed
    const existing = await WebhookEvent.findOne({ eventId });
    if (existing) {
      return res.json({ success: true, message: 'Already processed' });
    }

    // Process payment.captured
    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const payment = event.payload?.payment?.entity;
      const rzpOrderId = payment?.order_id;
      const rzpPaymentId = payment?.id;

      if (rzpOrderId) {
        const order = await Order.findOne({ razorpayOrderId: rzpOrderId });
        if (order && order.paymentStatus !== 'paid') {
          // Same logic as verifyPayment: decrement stock + mark paid
          let stockOk = true;
          for (const item of order.items) {
            const updated = await Product.findOneAndUpdate(
              { _id: item.productId, stock: { $gte: item.qty } },
              { $inc: { stock: -item.qty } }
            );
            if (!updated) {
              stockOk = false;
              break;
            }
          }
          if (stockOk) {
            order.paymentStatus = 'paid';
            order.status = 'confirmed';
            order.razorpayPaymentId = rzpPaymentId;
            order.paidAt = new Date();
            await order.save();
            console.log(`✅ Webhook: Order ${order._id} confirmed via payment.captured`);
          } else {
            console.warn(`⚠️ Webhook: Stock insufficient for order ${order._id}`);
          }
        }
      }
    }

    // Record event processed
    await WebhookEvent.create({ eventId, type: event.event });

    res.json({ success: true, received: true });
  } catch (err) {
    console.error('❌ Webhook error:', err);
    res.status(500).json({ success: false, message: 'Webhook handler error' });
  }
};