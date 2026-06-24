import { z } from 'zod';
import { Router, Request, Response } from 'express';
import * as service from './reports.service';
import { validateQuery } from '../../utils/validate';
import { authenticate } from '../../middleware/auth';

const salesQuerySchema = z.object({
  period: z.enum(['daily', 'weekly', 'monthly']).default('daily'),
});

const inventoryQuerySchema = z.object({
  type: z.enum(['current', 'low', 'expired']).default('current'),
});

const router = Router();
router.use(authenticate);

router.get('/sales', validateQuery(salesQuerySchema), (req: Request, res: Response) => {
  res.json(service.getSalesReport(req.query.period as string));
});

router.get('/sales/export', validateQuery(salesQuerySchema), (req: Request, res: Response) => {
  const csv = service.exportSalesReportCsv(req.query.period as string);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=sales-report-${req.query.period}.csv`);
  res.send(csv);
});

router.get('/inventory', validateQuery(inventoryQuerySchema), (req: Request, res: Response) => {
  res.json(service.getInventoryReport(req.query.type as string));
});

router.get('/inventory/export', validateQuery(inventoryQuerySchema), (req: Request, res: Response) => {
  const csv = service.exportInventoryReportCsv(req.query.type as string);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=inventory-report-${req.query.type}.csv`);
  res.send(csv);
});

export default router;
