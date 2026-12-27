import { z } from 'zod';
import { SUBSCRIBE_SOURCES } from './subscriber.model';

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(200),
  source: z.enum(SUBSCRIBE_SOURCES).default('footer'),
});

export const unsubscribeSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/, 'This unsubscribe link is not valid'),
});

export type SubscribeInput = z.infer<typeof subscribeSchema>;