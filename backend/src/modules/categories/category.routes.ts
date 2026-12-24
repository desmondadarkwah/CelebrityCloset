import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createCategorySchema, updateCategorySchema } from './category.validation';
import {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryByPath,
} from './category.controller';

const router = Router();
const adminOnly = [requireAuth, requireRole('admin')];

// Public
router.get('/', getCategories);
router.get('/resolve', getCategoryByPath);

// Admin
router.get('/admin', ...adminOnly, getAdminCategories);
router.post('/', ...adminOnly, validate(createCategorySchema), createCategory);
router.patch('/:id', ...adminOnly, validate(updateCategorySchema), updateCategory);
router.delete('/:id', ...adminOnly, deleteCategory);

export default router;