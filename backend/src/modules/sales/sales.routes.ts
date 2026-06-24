import { Router, Request, Response } from 'express';
import * as service from './sales.service';
import { validateBody, validateQuery } from '../../utils/validate';
import { createSaleSchema, saleQuerySchema } from './sales.schema';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(saleQuerySchema), (req: Request, res: Response) => {
  res.json(service.getAll(req.query as never));
});

router.get('/:id', (req: Request, res: Response) => {
  const item = service.getById(Number(req.params.id));
  if (!item) return res.status(404).json({ message: 'Sale not found' });
  res.json(item);
});

router.post('/', authorize('Admin', 'Pharmacist'), validateBody(createSaleSchema), (req: Request, res: Response) => {
  try {
    const sale = service.create(req.user!.id, req.body);
    res.status(201).json(sale);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to create sale';
    res.status(400).json({ message });
  }
});

export default router;
