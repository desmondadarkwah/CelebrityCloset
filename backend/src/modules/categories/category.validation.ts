import { z } from 'zod';
import { SIZE_SYSTEMS } from './category.model';

// A valid MongoDB ID is 24 hexadecimal characters
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  parent: objectId.nullable().optional(),
  sizeSystem: z.enum(SIZE_SYSTEMS).optional(),
  order: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

// For updates, every field is optional
export const updateCategorySchema = createCategorySchema.partial();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;