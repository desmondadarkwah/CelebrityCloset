import { z } from 'zod';
import { objectId } from '../../utils/validation';
import { REVIEW_STATUSES } from './review.model';

export const createReviewSchema = z.object({
  orderNumber: z.string().trim().regex(/^CC-\d{6}$/i, 'Invalid order number'),
  productId: objectId,
  rating: z.number().int().min(1, 'Choose a star rating').max(5),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(10, 'Please write at least a sentence (10+ characters)').max(2000),
});

export const moderateReviewSchema = z.object({
  status: z.enum(REVIEW_STATUSES),
  reply: z.string().trim().max(1000).optional(),
});

export const listReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const adminListQuerySchema = z.object({
  status: z.enum(REVIEW_STATUSES).default('pending'),
  page: z.coerce.number().int().min(1).default(1),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type ModerateReviewInput = z.infer<typeof moderateReviewSchema>;