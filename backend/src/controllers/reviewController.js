import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import catchAsync from '../utils/catchAsync.js';

// Helper: recompute product rating
const recomputeRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { productId } },
    { $group: { _id: '$productId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const { avg = 0, count = 0 } = stats[0] || {};
  await Product.findByIdAndUpdate(productId, {
    ratingsAvg: Math.round(avg * 10) / 10,
    ratingsCount: count,
  });
};

// GET /api/products/:productId/reviews
export const listProductReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ productId: req.params.productId }).sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

// POST /api/products/:productId/reviews  (auth required, must have purchased)
export const createReview = catchAsync(async (req, res) => {
  const { rating, comment } = req.body;
  const productId = req.params.productId;

  // Check purchase
  const hasBought = await Order.findOne({
    userId: req.user._id,
    'items.productId': productId,
    paymentStatus: 'paid',
    status: { $in: ['confirmed', 'shipped', 'delivered'] },
  });
  if (!hasBought) throw new ApiError(403, 'You can only review products you have purchased');

  // Existing review?
  const existing = await Review.findOne({ productId, userId: req.user._id });
  if (existing) throw new ApiError(409, 'You already reviewed this product');

  const review = await Review.create({
    productId,
    userId: req.user._id,
    userName: req.user.name,
    rating,
    comment,
  });

  await recomputeRating(productId);
  res.status(201).json({ success: true, data: review });
});