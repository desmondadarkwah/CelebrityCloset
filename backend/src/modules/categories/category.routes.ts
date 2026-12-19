import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { createCategorySchema } from './category.validation';
import { getCategories, createCategory } from './category.controller';

const router = Router();

router.get('/', getCategories);
router.post('/', validate(createCategorySchema), createCategory); // TODO: admin only

export default router;