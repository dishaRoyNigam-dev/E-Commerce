import { Router } from 'express';
import * as ctrl from '../controllers/reviewController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router({ mergeParams: true });

router.get('/', ctrl.listProductReviews);
router.post('/', protect, ctrl.createReview);

export default router;