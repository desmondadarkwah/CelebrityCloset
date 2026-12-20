import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { adjustStockSchema } from './inventory.validation';
import { adjustStock, getLogs } from './inventory.controller';

const router = Router();

// Every inventory route is admin-only
router.use(requireAuth, requireRole('admin'));

router.post('/variants/:variantId/adjust', validate(adjustStockSchema), adjustStock);
router.get('/variants/:variantId/logs', getLogs);

export default router;