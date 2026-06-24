import { z } from 'zod';
import { Router, Request, Response } from 'express';
import * as service from './inventory-alerts.service';
import { validateQuery } from '../../utils/validate';
import { authenticate } from '../../middleware/auth';

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  alertType: z.string().optional(),
  resolved: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(querySchema), (req: Request, res: Response) => {
  res.json(service.getAll(req.query as never));
});

router.get('/counts', (_req: Request, res: Response) => {
  res.json(service.getAlertCounts());
});

router.put('/:id/resolve', (req: Request, res: Response) => {
  const item = service.resolve(Number(req.params.id));
  if (!item) return res.status(404).json({ message: 'Alert not found' });
  res.json(item);
});

export default router;
