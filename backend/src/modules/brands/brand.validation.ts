import { z } from 'zod';

export const createBrandSchema = z.object({
  name: z.string().trim().min(1).max(60),
  logo: z.string().url().optional(),
  isActive: z.boolean().optional(),
});

export type CreateBrandInput = z.infer<typeof createBrandSchema>;