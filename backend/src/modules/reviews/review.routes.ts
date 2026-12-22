import { Router, Request, Response } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth } from '../../middleware/auth';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import { createReviewSchema, listReviewsQuerySchema } from './review.validation';
import { createReview, getReviewableItems, listProductReviews } from './review.service';

const router = Router();

// Public: approved reviews for a product
router.get('/product/:productId', async (req: Request, res: Response) => {
  const productId = parseOrThrow(objectId, req.params.productId);
  const { page, limit } = parseOrThrow(listReviewsQuerySchema, req.query);
  const result = await listProductReviews(productId, page, limit);
  res.json({ success: true, data: result });
});

// Signed-in customer: write a review
router.post('/', requireAuth, validate(createReviewSchema), async (req: Request, res: Response) => {
  const result = await createReview(req.user!.userId, req.body);
  res.status(201).json({ success: true, data: result });
});

// Signed-in customer: items waiting for a review
router.get('/reviewable', requireAuth, async (req: Request, res: Response) => {
  const items = await getReviewableItems(req.user!.userId);
  res.json({ success: true, data: items });
});

export default router;