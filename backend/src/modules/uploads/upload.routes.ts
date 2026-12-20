import { Router, Request, Response } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createUploadSignature } from './upload.service';

const router = Router();

router.get('/signature', requireAuth, requireRole('admin'), (_req: Request, res: Response) => {
  res.json({ success: true, data: createUploadSignature() });
});

export default router;