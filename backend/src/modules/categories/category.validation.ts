import { z } from 'zod';
import { SIZE_SYSTEMS } from './category.model';
import { objectId } from '../../utils/validation';

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  parent: objectId.nullable().optional(),
  sizeSystem: z.enum(SIZE_SYSTEMS).optional(),
  order: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

// Moving a category to a different parent isn't allowed (it could break the 3-level rule and old links)
export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    sizeSystem: z.enum(SIZE_SYSTEMS).optional(),
    order: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;