import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { createCategorySchema } from './category.validation';
import { getCategories, createCategory } from './category.controller';
import { requireAuth, requireRole } from '../../middleware/auth';

const router = Router();

router.get('/', getCategories);
router.post('/', requireAuth, requireRole('admin'), validate(createCategorySchema), createCategory);

export default router;