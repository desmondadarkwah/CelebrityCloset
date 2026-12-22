import { Router, Request, Response } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import { adminListQuerySchema, moderateReviewSchema } from './review.validation';
import { listReviewsForAdmin, moderateReview } from './review.service';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', async (req: Request, res: Response) => {
  const { status, page } = parseOrThrow(adminListQuerySchema, req.query);
  const result = await listReviewsForAdmin(status, page);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

router.patch('/:id', validate(moderateReviewSchema), async (req: Request, res: Response) => {
  const reviewId = parseOrThrow(objectId, req.params.id);
  const review = await moderateReview(reviewId, req.body);
  res.json({ success: true, data: review });
});

export default router;