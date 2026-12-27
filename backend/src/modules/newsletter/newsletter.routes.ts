import { Router, Request, Response } from 'express';
import { validate } from '../../middleware/validate';
import { checkoutLimiter } from '../../middleware/rateLimit';
import { subscribeSchema, unsubscribeSchema } from './newsletter.validation';
import { subscribe, unsubscribeByToken } from './newsletter.service';

const router = Router();

router.post('/subscribe', checkoutLimiter, validate(subscribeSchema), async (req: Request, res: Response) => {
  await subscribe(req.body);
  res.json({ success: true, data: { message: "Thanks, you're on the list." } });
});

router.post('/unsubscribe', checkoutLimiter, validate(unsubscribeSchema), async (req: Request, res: Response) => {
  const result = await unsubscribeByToken(req.body.token);
  res.json({ success: true, data: result });
});

export default router;