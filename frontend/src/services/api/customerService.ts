import { apiClient } from './client';
import type { Customer, PaginatedResponse, PaginationParams } from '@/shared/types';

export const apiCustomerService = {
  getAll: async (params: PaginationParams = {}): Promise<PaginatedResponse<Customer>> => {
    const { data } = await apiClient.get('/customers', { params });
    return data;
  },
  getById: async (id: number): Promise<Customer> => {
    const { data } = await apiClient.get(`/customers/${id}`);
    return data;
  },
  create: async (payload: Partial<Customer>): Promise<Customer> => {
    const { data } = await apiClient.post('/customers', payload);
    return data;
  },
  update: async (id: number, payload: Partial<Customer>): Promise<Customer> => {
    const { data } = await apiClient.put(`/customers/${id}`, payload);
    return data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/customers/${id}`);
  },
};
