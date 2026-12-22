import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { trackingLimiter } from '../../middleware/rateLimit';
import { parseOrThrow } from '../../utils/parse';
import { getTracking } from './tracking.service';
import { requestReturn, RETURN_REASONS } from './returns.service';

const router = Router();

const orderNumber = z.string().trim().regex(/^CC-\d{6}$/i, 'Order numbers look like CC-000123');
const email = z.string().trim().email('Enter the email you used at checkout');

const trackQuerySchema = z.object({ order: orderNumber, email });

const returnRequestSchema = z.object({
  order: orderNumber,
  email,
  reason: z.enum(RETURN_REASONS),
  details: z.string().trim().max(500).optional(),
});

// Track an order (order number + email)
router.get('/track', trackingLimiter, async (req: Request, res: Response) => {
  const { order, email } = parseOrThrow(trackQuerySchema, req.query);
  const tracking = await getTracking(order, email);
  res.json({ success: true, data: tracking });
});

// Request a return (order number + email + reason)
router.post('/return', trackingLimiter, async (req: Request, res: Response) => {
  const { order, email, reason, details } = parseOrThrow(returnRequestSchema, req.body);
  const result = await requestReturn(order, email, { reason, details });
  res.status(201).json({ success: true, data: result });
});

export default router;