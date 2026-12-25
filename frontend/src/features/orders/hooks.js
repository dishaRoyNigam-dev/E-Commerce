import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as orderApi from '../../api/orderApi';

export const useMyOrders = () =>
  useQuery({
    queryKey: ['orders', 'my'],
    queryFn: () => orderApi.myOrdersApi().then((r) => r.data.data),
  });

export const useOrder = (id) =>
  useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.getOrderApi(id).then((r) => r.data.data),
    enabled: !!id,
  });

export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: orderApi.createOrderApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
};

// Admin
export const useAllOrders = (params) =>
  useQuery({
    queryKey: ['orders', 'all', params],
    queryFn: () => orderApi.listOrdersApi(params).then((r) => r.data),
    keepPreviousData: true,
  });

export const useUpdateOrderStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => orderApi.updateOrderStatusApi(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
};