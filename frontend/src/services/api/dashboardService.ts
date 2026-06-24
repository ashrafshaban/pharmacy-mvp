import { apiClient } from './client';
import type {
  DashboardStats,
  Sale,
  InventoryAlert,
  PaginatedResponse,
  PaginationParams,
  SalesReport,
  InventoryReport,
  AlertSettings,
} from '@/shared/types';

export const apiDashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const { data } = await apiClient.get('/dashboard/stats');
    return data;
  },
  getRecentTransactions: async (limit = 10): Promise<Sale[]> => {
    const { data } = await apiClient.get('/dashboard/recent-transactions', { params: { limit } });
    return data;
  },
};

export const apiInventoryAlertService = {
  getAll: async (params: PaginationParams & { alertType?: string } = {}): Promise<PaginatedResponse<InventoryAlert>> => {
    const { data } = await apiClient.get('/inventory-alerts', { params });
    return data;
  },
  resolve: async (id: number): Promise<InventoryAlert> => {
    const { data } = await apiClient.put(`/inventory-alerts/${id}/resolve`);
    return data;
  },
};

export const apiReportService = {
  getSalesReport: async (period: string): Promise<SalesReport> => {
    const { data } = await apiClient.get('/reports/sales', { params: { period } });
    return data;
  },
  getInventoryReport: async (type: string): Promise<InventoryReport> => {
    const { data } = await apiClient.get('/reports/inventory', { params: { type } });
    return data;
  },
  exportSalesCsv: async (period: string): Promise<string> => {
    const { data } = await apiClient.get('/reports/sales/export', { params: { period }, responseType: 'text' });
    return data;
  },
  exportInventoryCsv: async (type: string): Promise<string> => {
    const { data } = await apiClient.get('/reports/inventory/export', { params: { type }, responseType: 'text' });
    return data;
  },
};

export const apiSettingsService = {
  getAlertSettings: async (): Promise<AlertSettings> => {
    const { data } = await apiClient.get('/settings/alerts');
    return data;
  },
};
