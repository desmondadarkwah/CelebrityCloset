import { z } from 'zod';
import { objectId } from '../../utils/validation';
import { DISCOUNT_TYPES } from './discount.model';

const code = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9-]{3,30}$/, 'Codes are 3–30 letters, numbers or dashes, e.g. WELCOME10');

// Shared fields (no cross-field rules here, so it can be reused for updates)
const discountFields = z.object({
  code,
  description: z.string().trim().max(200).optional(),
  type: z.enum(DISCOUNT_TYPES),
  value: z.number().int().min(1),
  minSubtotal: z.number().int().min(0).optional(),
  startsAt: z.coerce.date().nullable().optional(),
  expiresAt: z.coerce.date().nullable().optional(),
  maxUses: z.number().int().min(1).nullable().optional(),
  onePerCustomer: z.boolean().optional(),
  excludeSaleItems: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const percentRule = (v: { type?: string; value?: number }) => v.type !== 'percent' || v.value == null || v.value <= 90;
const datesRule = (v: { startsAt?: Date | null; expiresAt?: Date | null }) =>
  !v.startsAt || !v.expiresAt || v.expiresAt > v.startsAt;

export const createDiscountSchema = discountFields
  .refine(percentRule, { message: 'Percentage discounts can be at most 90%', path: ['value'] })
  .refine(datesRule, { message: 'The end date must be after the start date', path: ['expiresAt'] });

// The code itself can't be changed after creation (it would confuse usage counts)
export const updateDiscountSchema = discountFields
  .omit({ code: true })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' })
  .refine(percentRule, { message: 'Percentage discounts can be at most 90%', path: ['value'] })
  .refine(datesRule, { message: 'The end date must be after the start date', path: ['expiresAt'] });

// Public: check a code before paying
export const previewDiscountSchema = z.object({
  code: z.string().trim().min(1, 'Enter a code').max(30),
  email: z.string().trim().toLowerCase().email().optional(),
  items: z
    .array(z.object({ variantId: objectId, quantity: z.number().int().min(1).max(10) }))
    .min(1, 'Your bag is empty')
    .max(50),
});

export type CreateDiscountInput = z.infer<typeof createDiscountSchema>;
export type UpdateDiscountInput = z.infer<typeof updateDiscountSchema>;
export type PreviewDiscountInput = z.infer<typeof previewDiscountSchema>;