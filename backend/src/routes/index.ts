import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import categoriesRoutes from '../modules/categories/categories.routes';
import medicinesRoutes from '../modules/medicines/medicines.routes';
import customersRoutes from '../modules/customers/customers.routes';
import salesRoutes from '../modules/sales/sales.routes';
import inventoryAlertsRoutes from '../modules/inventory-alerts/inventory-alerts.routes';
import dashboardRoutes from '../modules/dashboard/dashboard.routes';
import reportsRoutes from '../modules/reports/reports.routes';
import settingsRoutes from '../modules/settings/settings.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categories', categoriesRoutes);
router.use('/medicines', medicinesRoutes);
router.use('/customers', customersRoutes);
router.use('/sales', salesRoutes);
router.use('/inventory-alerts', inventoryAlertsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportsRoutes);
router.use('/settings', settingsRoutes);

export default router;
