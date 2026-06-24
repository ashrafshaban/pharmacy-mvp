import { Router, Request, Response } from 'express';
import * as service from './customers.service';
import { validateBody, validateQuery } from '../../utils/validate';
import { customerSchema, customerUpdateSchema, customerQuerySchema } from './customers.schema';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(customerQuerySchema), (req: Request, res: Response) => {
  res.json(service.getAll(req.query as never));
});

router.get('/:id', (req: Request, res: Response) => {
  const item = service.getById(Number(req.params.id));
  if (!item) return res.status(404).json({ message: 'Customer not found' });
  res.json(item);
});

router.post('/', authorize('Admin', 'Pharmacist'), validateBody(customerSchema), (req: Request, res: Response) => {
  const body = { ...req.body, email: req.body.email || null };
  res.status(201).json(service.create(body));
});

router.put(
  '/:id',
  authorize('Admin', 'Pharmacist'),
  validateBody(customerUpdateSchema),
  (req: Request, res: Response) => {
    const item = service.update(Number(req.params.id), req.body);
    if (!item) return res.status(404).json({ message: 'Customer not found' });
    res.json(item);
  }
);

router.delete('/:id', authorize('Admin'), (req: Request, res: Response) => {
  const deleted = service.remove(Number(req.params.id));
  if (!deleted) return res.status(404).json({ message: 'Customer not found' });
  res.status(204).send();
});

export default router;
