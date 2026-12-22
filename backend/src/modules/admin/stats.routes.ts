import { Router, Request, Response } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth';
import { getDashboardStats } from './stats.service';

const router = Router();

router.get('/', requireAuth, requireRole('admin'), async (_req: Request, res: Response) => {
  const stats = await getDashboardStats();
  res.json({ success: true, data: stats });
});

export default router;