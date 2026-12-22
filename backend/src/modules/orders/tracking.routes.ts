import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { trackingLimiter } from '../../middleware/rateLimit';
import { parseOrThrow } from '../../utils/parse';
import { getTracking } from './tracking.service';

const router = Router();

const trackQuerySchema = z.object({
  order: z.string().trim().regex(/^CC-\d{6}$/i, 'Order numbers look like CC-000123'),
  email: z.string().trim().email('Enter the email you used at checkout'),
});

router.get('/track', trackingLimiter, async (req: Request, res: Response) => {
  const { order, email } = parseOrThrow(trackQuerySchema, req.query);
  const tracking = await getTracking(order, email);
  res.json({ success: true, data: tracking });
});

export default router;