import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createProductSchema, updateProductSchema, setImagesSchema } from './product.validation';
import {
  createProduct,
  updateProduct,
  setImages,
  getAdminProduct,
  listAdminProducts,
} from './product.controller';

const router = Router();

// One line locks every route below to admins
router.use(requireAuth, requireRole('admin'));

router.get('/', listAdminProducts);
router.post('/', validate(createProductSchema), createProduct);
router.get('/:id', getAdminProduct);
router.patch('/:id', validate(updateProductSchema), updateProduct);
router.put('/:id/images', validate(setImagesSchema), setImages);

export default router;