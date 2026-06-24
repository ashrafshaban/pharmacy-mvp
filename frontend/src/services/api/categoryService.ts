import { apiClient } from './client';
import type { Category, PaginatedResponse, PaginationParams } from '@/shared/types';

export const apiCategoryService = {
  getAll: async (params: PaginationParams = {}): Promise<PaginatedResponse<Category>> => {
    const { data } = await apiClient.get('/categories', { params });
    return data;
  },
  getAllSimple: async (): Promise<Category[]> => {
    const { data } = await apiClient.get('/categories/all');
    return data;
  },
  getById: async (id: number): Promise<Category> => {
    const { data } = await apiClient.get(`/categories/${id}`);
    return data;
  },
  create: async (payload: Partial<Category>): Promise<Category> => {
    const { data } = await apiClient.post('/categories', payload);
    return data;
  },
  update: async (id: number, payload: Partial<Category>): Promise<Category> => {
    const { data } = await apiClient.put(`/categories/${id}`, payload);
    return data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/categories/${id}`);
  },
};
