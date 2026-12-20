import { z } from 'zod';

export const adjustStockSchema = z.object({
  change: z
    .number()
    .int()
    .min(-10000)
    .max(10000)
    .refine((n) => n !== 0, 'Change cannot be zero'),
  // Admins can only use these. "sale" and "cancellation" come from orders automatically
  reason: z.enum(['restock', 'return', 'correction']),
  note: z.string().trim().max(200).optional(),
});

export type AdjustStockInput = z.infer<typeof adjustStockSchema>;