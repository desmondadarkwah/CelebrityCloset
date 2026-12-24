import { Router, Request, Response } from 'express';
import { validate } from '../../middleware/validate';
import { checkoutLimiter } from '../../middleware/rateLimit';
import { previewDiscountSchema } from './discount.validation';
import { previewDiscount } from './discount.service';

const router = Router();

// "Apply" at checkout. Rate-limited so nobody can guess codes by trying thousands
router.post('/preview', checkoutLimiter, validate(previewDiscountSchema), async (req: Request, res: Response) => {
  const result = await previewDiscount(req.body);
  res.json({ success: true, data: result });
});

export default router;