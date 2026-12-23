import { z } from 'zod';
import { objectId, pence } from '../../utils/validation';
import { PRODUCT_STATUSES } from './product.model';

const variantInputSchema = z
  .object({
    options: z
      .object({
        size: z.string().trim().max(20).optional(),
        colour: z.string().trim().max(30).optional(),
        volume: z.string().trim().max(20).optional(),
      })
      .default({}),
    sku: z.string().trim().max(50).optional(),
    price: pence,
    compareAtPrice: pence.optional(),
    stock: z.number().int().min(0).default(0),
    lowStockThreshold: z.number().int().min(0).optional(),
  })
  .refine((v) => v.compareAtPrice == null || v.compareAtPrice > v.price, {
    message: 'Compare-at price must be higher than the price',
    path: ['compareAtPrice'],
  });

export const createProductSchema = z.object({
  title: z.string().trim().min(2).max(150),
  brand: objectId,
  category: objectId,
  description: z.string().max(5000).optional(),
  details: z.array(z.string().trim().max(200)).max(20).optional(),
  status: z.enum(PRODUCT_STATUSES).optional(),
  tags: z.array(z.string().trim().toLowerCase().max(30)).max(20).optional(),
  // Country codes like GB, GH, NG, US
  blockedCountries: z.array(z.string().length(2).toUpperCase()).optional(),
  isFeatured: z.boolean().optional(),
  variants: z.array(variantInputSchema).min(1, 'A product needs at least one variant').max(100),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type VariantInput = z.infer<typeof variantInputSchema>;

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
  category: objectId.optional(),
  brand: z.string().trim().optional(), // brand slug, e.g. "nike"
  minPrice: z.coerce.number().int().min(0).optional(), // pence
  maxPrice: z.coerce.number().int().min(0).optional(), // pence
  inStock: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  onSale: z.enum(['true', 'false']).transform((v) => v === 'true').optional(), // the Sale page
  sort: z.enum(['newest', 'price_asc', 'price_desc']).default('newest'),
  q: z.string().trim().max(100).optional(), // search text
});

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

export const setImagesSchema = z.object({
  images: z
    .array(
      z.object({
        url: z
          .string()
          .url()
          .refine(
            (u) => u.startsWith(`https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`),
            'Images must be hosted on our Cloudinary account'
          ),
        publicId: z.string().min(1).max(200),
        alt: z.string().trim().max(150).optional(),
      })
    )
    .max(12, 'Maximum 12 images per product'),
});

export type SetImagesInput = z.infer<typeof setImagesSchema>;

// Edit product details. Variants are managed separately
export const updateProductSchema = createProductSchema.omit({ variants: true }).partial();

export const adminListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  status: z.enum(PRODUCT_STATUSES).optional(),
  q: z.string().trim().max(100).optional(),
});

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type AdminListQuery = z.infer<typeof adminListQuerySchema>;