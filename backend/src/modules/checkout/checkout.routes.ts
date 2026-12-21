import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate';
import { optionalAuth } from '../../middleware/auth';
import { checkoutLimiter } from '../../middleware/rateLimit';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import { checkoutSchema } from './checkout.validation';
import { createCheckout } from './checkout.service';
import { getOrderConfirmation } from '../orders/confirmation.service';

const router = Router();

// Start checkout: hold stock, create order, prepare Stripe payment
router.post(
  '/',
  checkoutLimiter,
  optionalAuth,
  validate(checkoutSchema),
  async (req: Request, res: Response) => {
    const result = await createCheckout(req.body, req.user?.userId);
    res.status(201).json({ success: true, data: result });
  }
);

// "Thank you" page: needs the order ID AND the matching Stripe payment ID
router.get('/confirmation/:orderId', async (req: Request, res: Response) => {
  const orderId = parseOrThrow(objectId, req.params.orderId);
  const paymentIntentId = parseOrThrow(
    z.string().startsWith('pi_').max(100),
    req.query.payment_intent
  );

  const order = await getOrderConfirmation(orderId, paymentIntentId);
  res.json({ success: true, data: order });
});

export default router;