import Order from '../models/Order.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import catchAsync from '../utils/catchAsync.js';

// POST /api/orders — create order (pending payment)
export const createOrder = catchAsync(async (req, res) => {
  const { items, shippingAddress } = req.body;

  if (!items?.length) throw new ApiError(400, 'Cart is empty');
  if (!shippingAddress) throw new ApiError(400, 'Shipping address required');

  // Build items with prices from DB (never trust client prices)
  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) throw new ApiError(400, `Product not found: ${item.productId}`);
    if (product.status !== 'active') throw new ApiError(400, `Product not available: ${product.name}`);
    if (product.stock < item.qty) throw new ApiError(400, `Insufficient stock for ${product.name}`);

    orderItems.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      qty: item.qty,
      image: product.images?.[0]?.url,
    });
    subtotal += product.price * item.qty;
  }

  const order = await Order.create({
    userId: req.user._id,
    items: orderItems,
    subtotal,
    shipping: 0,
    total: subtotal,
    shippingAddress,
    status: 'pending',
    paymentStatus: 'pending',
  });

  res.status(201).json({ success: true, data: order });
});

// GET /api/orders/my
export const myOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

// GET /api/orders/:id
export const getOrder = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  // User can see own order; admin can see all
  if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized');
  }
  res.json({ success: true, data: order });
});

// GET /api/orders (admin)
export const listOrders = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const query = status ? { status } : {};

  const [items, total] = await Promise.all([
    Order.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
  });
});

// PATCH /api/orders/:id/status (admin)
export const updateOrderStatus = catchAsync(async (req, res) => {
  const { status } = req.body;
  const valid = ['confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!valid.includes(status)) throw new ApiError(400, 'Invalid status');

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  // If cancelling a paid order → restore stock + mark refund pending
  if (status === 'cancelled' && order.status !== 'cancelled') {
    // Stock is only taken on payment, so only paid orders give it back
    if (order.paymentStatus === 'paid') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.qty } });
      }
      order.paymentStatus = 'refund_pending';
    }
  }

  order.status = status;
  await order.save();
  res.json({ success: true, data: order });
});
