import { Router, Request, Response } from 'express';
import * as authService from './auth.service';
import { validateBody } from '../../utils/validate';
import { loginSchema } from './auth.schema';
import { authenticate } from '../../middleware/auth';

const router = Router();

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: { type: string }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', validateBody(loginSchema), (req: Request, res: Response) => {
  const result = authService.login(req.body.username, req.body.password);
  if (!result) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json(result);
});

router.get('/me', authenticate, (req: Request, res: Response) => {
  const user = authService.getMe(req.user!.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json(user);
});

export default router;
