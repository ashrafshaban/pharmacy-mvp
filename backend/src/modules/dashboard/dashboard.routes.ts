import { Router, Request, Response } from 'express';
import * as service from './dashboard.service';
import { authenticate } from '../../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/stats', (_req: Request, res: Response) => {
  res.json(service.getStats());
});

router.get('/recent-transactions', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 10;
  res.json(service.getRecentTransactions(limit));
});

export default router;
