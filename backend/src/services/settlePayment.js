import Order from '../models/Order.js';
import Product from '../models/Product.js';

// Single place that marks an order paid. The atomic claim means /verify and the
// webhook can race without decrementing stock twice.
export async function settlePayment(orderId, razorpayPaymentId) {
  const order = await Order.findOneAndUpdate(
    { _id: orderId, paymentStatus: 'pending', status: { $ne: 'cancelled' } },
    { $set: { paymentStatus: 'paid', status: 'confirmed', razorpayPaymentId, paidAt: new Date() } },
    { new: true }
  );

  if (!order) {
    // Money arrived for a cancelled order: flag it for a refund
    await Order.updateOne(
      { _id: orderId, status: 'cancelled', paymentStatus: 'pending' },
      { $set: { paymentStatus: 'refund_pending', razorpayPaymentId } }
    );
    return Order.findById(orderId);
  }

  const taken = [];
  for (const item of order.items) {
    const ok = await Product.findOneAndUpdate(
      { _id: item.productId, stock: { $gte: item.qty } },
      { $inc: { stock: -item.qty } }
    );
    if (!ok) {
      for (const t of taken) await Product.updateOne({ _id: t.productId }, { $inc: { stock: t.qty } });
      order.paymentStatus = 'refund_pending';
      order.status = 'cancelled';
      return order.save();
    }
    taken.push(item);
  }
  return order;
}
