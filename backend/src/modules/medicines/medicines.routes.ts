import { Router, Request, Response } from 'express';
import * as service from './medicines.service';
import { validateBody, validateQuery } from '../../utils/validate';
import { medicineSchema, medicineUpdateSchema, medicineQuerySchema } from './medicines.schema';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(medicineQuerySchema), (req: Request, res: Response) => {
  res.json(service.getAll(req.query as never));
});

router.get('/:id', (req: Request, res: Response) => {
  const item = service.getById(Number(req.params.id));
  if (!item) return res.status(404).json({ message: 'Medicine not found' });
  res.json(item);
});

router.post('/', authorize('Admin', 'Pharmacist'), validateBody(medicineSchema), (req: Request, res: Response) => {
  try {
    const body = {
      ...req.body,
      prescription_required: req.body.prescription_required ?? false,
    };
    res.status(201).json(service.create(body));
  } catch (e: unknown) {
    const err = e as { code?: string };
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ message: 'SKU already exists' });
    }
    throw e;
  }
});

router.put(
  '/:id',
  authorize('Admin', 'Pharmacist'),
  validateBody(medicineUpdateSchema),
  (req: Request, res: Response) => {
    const item = service.update(Number(req.params.id), req.body);
    if (!item) return res.status(404).json({ message: 'Medicine not found' });
    res.json(item);
  }
);

router.delete('/:id', authorize('Admin'), (req: Request, res: Response) => {
  const deleted = service.remove(Number(req.params.id));
  if (!deleted) return res.status(404).json({ message: 'Medicine not found' });
  res.status(204).send();
});

export default router;
