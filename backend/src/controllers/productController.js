import Product from '../models/Product.js';
import Category from '../models/Category.js';
import ApiError from '../utils/ApiError.js';
import catchAsync from '../utils/catchAsync.js';
import { slugify } from '../utils/slugify.js';
import { uploadBuffer, deleteImage } from '../services/cloudinaryService.js';

// GET /api/products — public listing (server-side pagination/filter/search/sort)
export const listProducts = catchAsync(async (req, res) => {
  const { page, limit, search, category, minPrice, maxPrice, sort, status } = req.query;

  const query = {};
  // Public only sees active unless admin requests draft
  if (req.user?.role === 'admin' && status) query.status = status;
  else query.status = 'active';

  if (search) query.$text = { $search: search };
  if (category) query.categoryId = category;
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined) query.price.$gte = minPrice;
    if (maxPrice !== undefined) query.price.$lte = maxPrice;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name_asc: { name: 1 },
    rating: { ratingsAvg: -1 },
  };
  const sortObj = sortMap[sort] || sortMap.newest;

  const [items, total] = await Promise.all([
    Product.find(query)
      .populate('categoryId', 'name slug')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// GET /api/products/:id
export const getProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('categoryId', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, data: product });
});

// POST /api/products (admin) — multipart: fields + images (up to 5)
export const createProduct = catchAsync(async (req, res) => {
  const { name, description, price, compareAtPrice, categoryId, stock, status } = req.body;

  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(400, 'Invalid category');

  const images = [];
  if (req.files?.length) {
    for (const file of req.files) {
      const result = await uploadBuffer(file.buffer, 'ecommerce/products', file.mimetype);
      images.push({ url: result.secure_url, publicId: result.public_id });
    }
  }

  const product = await Product.create({
    name,
    slug: slugify(name),
    description,
    price,
    compareAtPrice,
    categoryId,
    stock,
    status,
    images,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: product });
});

// PUT /api/products/:id (admin) — optional new images appended
export const updateProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const fields = ['name', 'description', 'price', 'compareAtPrice', 'categoryId', 'stock', 'status'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) product[f] = req.body[f];
  });

  if (req.files?.length) {
    for (const file of req.files) {
      const result = await uploadBuffer(file.buffer, 'ecommerce/products', file.mimetype);
      product.images.push({ url: result.secure_url, publicId: result.public_id });
    }
  }

  await product.save();
  res.json({ success: true, data: product });
});

// DELETE /api/products/:id (admin) — also deletes Cloudinary images
export const deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  for (const img of product.images) {
    if (img.publicId) await deleteImage(img.publicId).catch(() => {});
  }
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});