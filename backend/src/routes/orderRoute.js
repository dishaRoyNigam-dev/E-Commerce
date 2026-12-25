import { Router } from 'express';
import * as ctrl from '../controllers/orderController.js';
import { protect, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();
router.use(protect);

router.post('/', ctrl.createOrder);
router.get('/my', ctrl.myOrders);

// Admin
router.get('/', requireRole('admin'), ctrl.listOrders);
router.patch('/:id/status', requireRole('admin'), ctrl.updateOrderStatus);

// User can view own, admin can view all (controller checks)
router.get('/:id', ctrl.getOrder);

export default router;