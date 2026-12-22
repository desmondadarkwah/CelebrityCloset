import { z } from 'zod';
import { pence } from '../../utils/validation';

const options = z.object({
  size: z.string().trim().max(20).optional(),
  colour: z.string().trim().max(30).optional(),
  volume: z.string().trim().max(20).optional(),
});

// Add a new size/option to an existing product
export const addVariantSchema = z
  .object({
    options: options.default({}),
    sku: z.string().trim().max(50).optional(),
    price: pence,
    compareAtPrice: pence.optional(),
    stock: z.number().int().min(0).max(10000).default(0),
    lowStockThreshold: z.number().int().min(0).optional(),
  })
  .refine((v) => v.compareAtPrice == null || v.compareAtPrice > v.price, {
    message: 'Compare-at price must be higher than the price',
    path: ['compareAtPrice'],
  });

// Edit an existing size. Stock is NOT here (it changes only through restock, so it's logged)
export const updateVariantSchema = z.object({
  options: options.optional(),
  sku: z.string().trim().max(50).optional(),
  price: pence.optional(),
  compareAtPrice: pence.nullable().optional(), // null = end the sale
  lowStockThreshold: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export type AddVariantInput = z.infer<typeof addVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;