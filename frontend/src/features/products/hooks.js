import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as productApi from '../../api/productApi';

export const useProducts = (params) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => productApi.listProductsApi(params).then((r) => r.data),
    keepPreviousData: true,
  });

export const useProduct = (id) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: () => productApi.getProductApi(id).then((r) => r.data.data),
    enabled: !!id,
  });

export const useCreateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productApi.createProductApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};

export const useUpdateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }) => productApi.updateProductApi(id, formData),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};

export const useDeleteProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productApi.deleteProductApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};