import { z } from 'zod';
import { ORDER_STATUSES } from './order.model';

export const listOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  status: z.enum(ORDER_STATUSES).optional(),
  q: z.string().trim().max(100).optional(), // order number or email
});

export const updateStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES),
    note: z.string().trim().max(300).optional(),
    carrier: z.string().trim().max(50).optional(),
    trackingNumber: z.string().trim().max(100).optional(),
  })
  .refine((d) => d.status !== 'shipped' || (d.carrier && d.trackingNumber), {
    message: 'Carrier and tracking number are required when marking an order as shipped',
    path: ['trackingNumber'],
  });

export const cancelOrderSchema = z.object({
  reason: z.string().trim().min(3, 'Please give a reason').max(300),
});

export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
export type CancelOrderInput = z.infer<typeof cancelOrderSchema>;