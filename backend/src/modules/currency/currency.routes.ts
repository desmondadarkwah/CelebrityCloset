import { Router, Request, Response } from 'express';
import { getRates } from './currency.service';

const router = Router();

router.get('/rates', async (_req: Request, res: Response) => {
  const rates = await getRates();
  res.json({ success: true, data: rates });
});

export default router;