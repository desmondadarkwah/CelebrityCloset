import { z } from 'zod';

export const createBrandSchema = z.object({
  name: z.string().trim().min(1).max(60),
  logo: z.string().url().optional(),
  isActive: z.boolean().optional(),
});

export const updateBrandSchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
    logo: z.string().url().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;