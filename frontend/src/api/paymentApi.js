import api from './axios';

export const createRazorpayOrderApi = (orderId) =>
  api.post('/payments/create-razorpay-order', { orderId });

export const verifyPaymentApi = (data) => api.post('/payments/verify', data);

export const listReviewsApi = (productId) => api.get(`/products/${productId}/reviews`);
export const createReviewApi = (productId, data) =>
  api.post(`/products/${productId}/reviews`, data);