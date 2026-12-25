import api from './axios';

export const createOrderApi = (data) => api.post('/orders', data);
export const myOrdersApi = () => api.get('/orders/my');
export const getOrderApi = (id) => api.get(`/orders/${id}`);

// Admin
export const listOrdersApi = (params) => api.get('/orders', { params });
export const updateOrderStatusApi = (id, status) =>
  api.patch(`/orders/${id}/status`, { status });