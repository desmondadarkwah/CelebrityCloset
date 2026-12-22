import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { updateStatusSchema, cancelOrderSchema } from './order.admin.validation';
import {
  listOrders,
  getOrder,
  updateStatus,
  cancelOrder,
  refundOrder,
  receiveReturn,
} from './order.admin.controller';

const router = Router();

const receiveReturnSchema = z.object({
  restock: z.boolean(), // true = put back on sale, false = damaged/worn
});

router.use(requireAuth, requireRole('admin'));

router.get('/', listOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', validate(updateStatusSchema), updateStatus);
router.post('/:id/cancel', validate(cancelOrderSchema), cancelOrder);
router.post('/:id/refund', refundOrder);
router.post('/:id/return/receive', validate(receiveReturnSchema), receiveReturn);

export default router;