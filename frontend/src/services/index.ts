import { appConfig } from '@/app/config';
import { apiAuthService } from './api/authService';
import { apiCategoryService } from './api/categoryService';
import { apiMedicineService } from './api/medicineService';
import { apiCustomerService } from './api/customerService';
import { apiSaleService } from './api/saleService';
import {
  apiDashboardService,
  apiInventoryAlertService,
  apiReportService,
  apiSettingsService,
} from './api/dashboardService';

// In mock mode, MSW intercepts axios calls — same service implementations work for both modes
export const authService = apiAuthService;
export const categoryService = appConfig.isMock ? apiCategoryService : apiCategoryService;
export const medicineService = apiMedicineService;
export const customerService = apiCustomerService;
export const saleService = apiSaleService;
export const dashboardService = apiDashboardService;
export const inventoryAlertService = apiInventoryAlertService;
export const reportService = apiReportService;
export const settingsService = apiSettingsService;
