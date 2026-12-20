import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createProductSchema, setImagesSchema } from './product.validation';
import { createProduct, getProductBySlug, listProducts, setImages } from './product.controller';

const router = Router();

router.post('/', requireAuth, requireRole('admin'), validate(createProductSchema), createProduct);
router.get('/', listProducts);
router.get('/:slug', getProductBySlug);
router.put('/:id/images', requireAuth, requireRole('admin'), validate(setImagesSchema), setImages);

export default router;