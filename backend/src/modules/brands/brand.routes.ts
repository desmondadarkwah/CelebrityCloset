import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createBrandSchema, updateBrandSchema } from './brand.validation';
import { getBrands, getAdminBrands, createBrand, updateBrand, deleteBrand } from './brand.controller';

const router = Router();
const adminOnly = [requireAuth, requireRole('admin')];

// Public
router.get('/', getBrands);

// Admin
router.get('/admin', ...adminOnly, getAdminBrands);
router.post('/', ...adminOnly, validate(createBrandSchema), createBrand);
router.patch('/:id', ...adminOnly, validate(updateBrandSchema), updateBrand);
router.delete('/:id', ...adminOnly, deleteBrand);

export default router;