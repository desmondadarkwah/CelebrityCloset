import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { updateStatusSchema } from './order.admin.validation';
import { listOrders, getOrder, updateStatus } from './order.admin.controller';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', validate(updateStatusSchema), updateStatus);

export default router;