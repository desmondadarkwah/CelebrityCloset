import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createBrandSchema } from './brand.validation';
import { getBrands, createBrand } from './brand.controller';

const router = Router();

router.get('/', getBrands);
router.post('/', requireAuth, requireRole('admin'), validate(createBrandSchema), createBrand);

export default router;