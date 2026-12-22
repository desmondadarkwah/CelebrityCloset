import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createProductSchema, updateProductSchema, setImagesSchema } from './product.validation';
import { addVariantSchema, updateVariantSchema } from './variant.validation';
import {
  createProduct,
  updateProduct,
  setImages,
  getAdminProduct,
  listAdminProducts,
} from './product.controller';
import { addVariant, updateVariant } from './variant.admin.controller';

const router = Router();

// One line locks every route below to admins
router.use(requireAuth, requireRole('admin'));

// Products
router.get('/', listAdminProducts);
router.post('/', validate(createProductSchema), createProduct);
router.get('/:id', getAdminProduct);
router.patch('/:id', validate(updateProductSchema), updateProduct);
router.put('/:id/images', validate(setImagesSchema), setImages);

// Sizes / options
router.post('/:id/variants', validate(addVariantSchema), addVariant);
router.patch('/:id/variants/:variantId', validate(updateVariantSchema), updateVariant);

export default router;