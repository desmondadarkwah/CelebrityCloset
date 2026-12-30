import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate';
import { optionalAuth } from '../../middleware/auth';
import { checkoutLimiter } from '../../middleware/rateLimit';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import { AppError } from '../../utils/AppError';
import { checkoutSchema } from './checkout.validation';
import { createCheckout } from './checkout.service';
import { getOrderConfirmation } from '../orders/confirmation.service';

const router = Router();

// CHECKOUT_ENABLED=false pauses orders for customers. Signed-in admins can still test
function checkoutOpen(req: Request, _res: Response, next: NextFunction) {
  const paused = process.env.CHECKOUT_ENABLED === 'false';
  if (paused && req.user?.role !== 'admin') {
    return next(new AppError("We're opening soon. Orders aren't being taken just yet.", 503));
  }
  next();
}

// Start checkout: hold stock, create order, prepare Stripe payment
router.post(
  '/',
  checkoutLimiter,
  optionalAuth,
  checkoutOpen,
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