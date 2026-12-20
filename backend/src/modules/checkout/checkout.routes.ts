import { Router, Request, Response } from 'express';
import { validate } from '../../middleware/validate';
import { optionalAuth } from '../../middleware/auth';
import { checkoutLimiter } from '../../middleware/rateLimit';
import { checkoutSchema } from './checkout.validation';
import { createCheckout } from './checkout.service';

const router = Router();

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

export default router;