import { apiClient } from './client';
import type { Sale, PaginatedResponse, PaginationParams, CreateSalePayload } from '@/shared/types';

export const apiSaleService = {
  getAll: async (params: PaginationParams = {}): Promise<PaginatedResponse<Sale>> => {
    const { data } = await apiClient.get('/sales', { params });
    return data;
  },
  getById: async (id: number): Promise<Sale> => {
    const { data } = await apiClient.get(`/sales/${id}`);
    return data;
  },
  create: async (payload: CreateSalePayload): Promise<Sale> => {
    const { data } = await apiClient.post('/sales', payload);
    return data;
  },
};
