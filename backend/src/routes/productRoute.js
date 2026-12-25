import { Router } from 'express';
import * as ctrl from '../controllers/productController.js';
import { protect, requireRole } from '../middlewares/authMiddleware.js';
import { uploadImages } from '../middlewares/upload.js';
import validate from '../middlewares/validate.js';
import {
  createProductSchema,
  updateProductSchema,
  listProductsSchema,
} from '../validators/productValidator.js';
import { idParamSchema } from '../validators/categoryValidator.js';

const router = Router();

// Public listing + detail
router.get('/', validate(listProductsSchema), ctrl.listProducts);
router.get('/:id', validate(idParamSchema), ctrl.getProduct);

// Admin: create/update/delete
router.post(
  '/',
  protect,
  requireRole('admin'),
  uploadImages,
  validate(createProductSchema),
  ctrl.createProduct
);
router.put(
  '/:id',
  protect,
  requireRole('admin'),
  uploadImages,
  validate(updateProductSchema),
  ctrl.updateProduct
);
router.delete('/:id', protect, requireRole('admin'), validate(idParamSchema), ctrl.deleteProduct);

export default router;