import { z } from 'zod';
import { objectId } from '../../utils/validation';

export const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  items: z
    .array(
      z.object({
        variantId: objectId,
        quantity: z.number().int().min(1).max(10),
        // Notice: NO price field. The browser never tells us prices
      })
    )
    .min(1, 'Your bag is empty')
    .max(50),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2).max(100),
    line1: z.string().trim().min(3).max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(100),
    postcode: z.string().trim().min(2).max(20),
    country: z.string().trim().length(2).toUpperCase(),
    phone: z.string().trim().min(6).max(30),
  }),
  shippingMethod: z.string().trim().min(1).max(30),
  displayCurrency: z.string().trim().length(3).toUpperCase().default('GBP'),
  discountCode: z.string().trim().toUpperCase().max(30).optional(), // the AMOUNT is always worked out by the server
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;