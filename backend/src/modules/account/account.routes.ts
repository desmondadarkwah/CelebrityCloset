import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { parseOrThrow } from '../../utils/parse';
import { listMyOrders, getMyOrder, getCheckoutDetails } from './account.service';

const router = Router();

// Every account route needs a signed-in customer
router.use(requireAuth);

router.get('/orders', async (req: Request, res: Response) => {
  const orders = await listMyOrders(req.user!.userId);
  res.json({ success: true, data: orders });
});

router.get('/orders/:orderNumber', async (req: Request, res: Response) => {
  const orderNumber = parseOrThrow(z.string().regex(/^CC-\d{6}$/i, 'Invalid order number'), req.params.orderNumber);
  const order = await getMyOrder(req.user!.userId, orderNumber);
  res.json({ success: true, data: order });
});

router.get('/checkout-details', async (req: Request, res: Response) => {
  const details = await getCheckoutDetails(req.user!.userId);
  res.json({ success: true, data: details });
});

export default router;