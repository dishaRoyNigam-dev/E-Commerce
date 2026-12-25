import { Router } from 'express';
import healthRoute from './healthRoute.js';
import authRoute from './authRoute.js';
import categoryRoute from './categoryRoute.js';
import productRoute from './productRoute.js';
import orderRoute from './orderRoute.js';
import paymentRoute from './paymentRoute.js';
import reviewRoute from './reviewRoute.js';

const router = Router();
router.use('/health', healthRoute);
router.use('/auth', authRoute);
router.use('/categories', categoryRoute);
router.use('/products', productRoute);
router.use('/products/:productId/reviews', reviewRoute);
router.use('/orders', orderRoute);
router.use('/payments', paymentRoute);

export default router;