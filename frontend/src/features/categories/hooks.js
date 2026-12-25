import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../../api/categoryApi';

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () => api.listCategoriesApi().then((r) => r.data.data),
  });

export const useCreateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createCategoryApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
};

export const useUpdateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => api.updateCategoryApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
};

export const useDeleteCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteCategoryApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
};