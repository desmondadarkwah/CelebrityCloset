import { z } from 'zod';
import { objectId, pence } from '../../utils/validation';
import { SIZE_REGIONS } from './country.model';

const methodSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]{2,30}$/, 'Method code must be 2–30 letters, numbers or dashes'),
    name: z.string().trim().min(2).max(60),
    price: pence,
    freeOver: pence.nullable().optional(), // null = no free-delivery threshold
    minDays: z.number().int().min(0).max(60),
    maxDays: z.number().int().min(0).max(60),
  })
  .refine((m) => m.maxDays >= m.minDays, {
    message: 'Max days must be the same as or more than min days',
    path: ['maxDays'],
  });

const methodsSchema = z
  .array(methodSchema)
  .min(1, 'A zone needs at least one delivery method')
  .max(5)
  .refine((ms) => new Set(ms.map((m) => m.code)).size === ms.length, {
    message: 'Each delivery method in a zone needs a different code',
  });

export const createZoneSchema = z.object({
  name: z.string().trim().min(2).max(60),
  methods: methodsSchema,
});

export const updateZoneSchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    methods: methodsSchema.optional(),
  })
  .refine((v) => v.name !== undefined || v.methods !== undefined, { message: 'Nothing to update' });

export const createCountrySchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, 'Use the 2-letter country code, e.g. KE'),
  name: z.string().trim().min(2).max(60),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Use the 3-letter currency code, e.g. KES'),
  sizeRegion: z.enum(SIZE_REGIONS).default('UK'),
  zone: objectId,
  enabled: z.boolean().optional(),
});

export const updateCountrySchema = z
  .object({
    zone: objectId.optional(),
    enabled: z.boolean().optional(),
  })
  .refine((v) => v.zone !== undefined || v.enabled !== undefined, { message: 'Nothing to update' });

export type MethodInput = z.infer<typeof methodSchema>;
export type CreateZoneInput = z.infer<typeof createZoneSchema>;
export type UpdateZoneInput = z.infer<typeof updateZoneSchema>;
export type CreateCountryInput = z.infer<typeof createCountrySchema>;
export type UpdateCountryInput = z.infer<typeof updateCountrySchema>;