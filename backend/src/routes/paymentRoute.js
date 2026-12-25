import { Router } from 'express';
import * as ctrl from '../controllers/paymentController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/create-razorpay-order', protect, ctrl.createRazorpayOrderForOrder);
router.post('/verify', protect, ctrl.verifyPayment);
// Webhook — public, raw body handled in app.js
// router.post('/webhook', ctrl.razorpayWebhook)  ← mount separately in app.js

export default router;