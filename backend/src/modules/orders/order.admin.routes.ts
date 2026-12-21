import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { updateStatusSchema, cancelOrderSchema } from './order.admin.validation';
import {
  listOrders,
  getOrder,
  updateStatus,
  cancelOrder,
  refundOrder,
} from './order.admin.controller';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', validate(updateStatusSchema), updateStatus);
router.post('/:id/cancel', validate(cancelOrderSchema), cancelOrder);
router.post('/:id/refund', refundOrder);

export default router;