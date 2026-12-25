import { Router } from 'express';
import * as ctrl from '../controllers/categoryController.js';
import { protect, requireRole } from '../middlewares/authMiddleware.js';
import validate from '../middlewares/validate.js';
import {
  createCategorySchema,
  updateCategorySchema,
  idParamSchema,
} from '../validators/categoryValidator.js';

const router = Router();

// Public
router.get('/', ctrl.listCategories);

// Admin
router.post('/', protect, requireRole('admin'), validate(createCategorySchema), ctrl.createCategory);
router.put('/:id', protect, requireRole('admin'), validate(updateCategorySchema), ctrl.updateCategory);
router.delete('/:id', protect, requireRole('admin'), validate(idParamSchema), ctrl.deleteCategory);

export default router;