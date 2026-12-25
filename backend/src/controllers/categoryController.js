import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import catchAsync from '../utils/catchAsync.js';
import { slugify } from '../utils/slugify.js';

export const listCategories = catchAsync(async (req, res) => {
  const filter = req.user?.role === 'admin' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ name: 1 });
  res.json({ success: true, data: categories });
});

export const createCategory = catchAsync(async (req, res) => {
  const { name, description } = req.body;
  const existing = await Category.findOne({ name: name.trim() });
  if (existing) throw new ApiError(409, 'Category name already exists');

  const category = await Category.create({
    name,
    slug: slugify(name),
    description,
  });
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = catchAsync(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new ApiError(404, 'Category not found');
  Object.assign(cat, req.body);
  await cat.save();
  res.json({ success: true, data: cat });
});

export const deleteCategory = catchAsync(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new ApiError(404, 'Category not found');
  const count = await Product.countDocuments({ categoryId: cat._id });
  if (count > 0) {
    throw new ApiError(400, `Cannot delete: ${count} products use this category`);
  }
  await cat.deleteOne();
  res.json({ success: true, message: 'Category deleted' });
});