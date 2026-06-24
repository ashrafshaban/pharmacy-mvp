import { Router, Request, Response } from 'express';
import * as service from './categories.service';
import { validateBody, validateQuery } from '../../utils/validate';
import { categorySchema, categoryUpdateSchema, paginationSchema } from './categories.schema';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', validateQuery(paginationSchema), (req: Request, res: Response) => {
  res.json(service.getAll(req.query as never));
});

router.get('/all', (_req: Request, res: Response) => {
  res.json(service.getAllSimple());
});

router.get('/:id', (req: Request, res: Response) => {
  const item = service.getById(Number(req.params.id));
  if (!item) return res.status(404).json({ message: 'Category not found' });
  res.json(item);
});

router.post('/', authorize('Admin'), validateBody(categorySchema), (req: Request, res: Response) => {
  try {
    res.status(201).json(service.create(req.body));
  } catch (e: unknown) {
    const err = e as { code?: string };
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ message: 'Category name already exists' });
    }
    throw e;
  }
});

router.put(
  '/:id',
  authorize('Admin'),
  validateBody(categoryUpdateSchema),
  (req: Request, res: Response) => {
    const item = service.update(Number(req.params.id), req.body);
    if (!item) return res.status(404).json({ message: 'Category not found' });
    res.json(item);
  }
);

router.delete('/:id', authorize('Admin'), (req: Request, res: Response) => {
  const deleted = service.remove(Number(req.params.id));
  if (!deleted) return res.status(404).json({ message: 'Category not found' });
  res.status(204).send();
});

export default router;
