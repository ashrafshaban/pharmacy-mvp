import { apiClient } from './client';
import type { Medicine, PaginatedResponse, PaginationParams } from '@/shared/types';

export interface MedicineQueryParams extends PaginationParams {
  categoryId?: number;
  status?: string;
}

export const apiMedicineService = {
  getAll: async (params: MedicineQueryParams = {}): Promise<PaginatedResponse<Medicine>> => {
    const { data } = await apiClient.get('/medicines', { params });
    return data;
  },
  getById: async (id: number): Promise<Medicine> => {
    const { data } = await apiClient.get(`/medicines/${id}`);
    return data;
  },
  create: async (payload: Partial<Medicine>): Promise<Medicine> => {
    const { data } = await apiClient.post('/medicines', payload);
    return data;
  },
  update: async (id: number, payload: Partial<Medicine>): Promise<Medicine> => {
    const { data } = await apiClient.put(`/medicines/${id}`, payload);
    return data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/medicines/${id}`);
  },
};
