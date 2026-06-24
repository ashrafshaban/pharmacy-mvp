import { z } from 'zod';
import { getDb } from '../../database/connection';
import { config } from '../../config';
import { Router, Request, Response } from 'express';
import { validateBody } from '../../utils/validate';
import { authenticate, authorize } from '../../middleware/auth';

const alertSettingsSchema = z.object({
  near_expiry_days: z.number().int().min(1).max(365),
  low_stock_threshold: z.number().int().min(0).optional(),
});

export function getAlertSettings() {
  const db = getDb();
  const nearExpiry = db.prepare("SELECT value FROM settings WHERE key = 'near_expiry_days'").get() as
    | { value: string }
    | undefined;

  return {
    near_expiry_days: nearExpiry ? parseInt(nearExpiry.value, 10) : config.nearExpiryDays,
    tax_rate: config.taxRate,
  };
}

export function updateAlertSettings(data: { near_expiry_days: number }) {
  const db = getDb();
  db.prepare(
    "INSERT INTO settings (key, value) VALUES ('near_expiry_days', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  ).run(String(data.near_expiry_days));

  return getAlertSettings();
}

const router = Router();
router.use(authenticate);

router.get('/alerts', (_req: Request, res: Response) => {
  res.json(getAlertSettings());
});

router.put(
  '/alerts',
  authorize('Admin'),
  validateBody(alertSettingsSchema),
  (req: Request, res: Response) => {
    res.json(updateAlertSettings(req.body));
  }
);

export default router;
