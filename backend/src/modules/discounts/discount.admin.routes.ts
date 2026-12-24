import { Router, Request, Response } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import { createDiscountSchema, updateDiscountSchema } from './discount.validation';
import { listDiscounts, createDiscount, updateDiscount } from './discount.service';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', async (_req: Request, res: Response) => {
  res.json({ success: true, data: await listDiscounts() });
});

router.post('/', validate(createDiscountSchema), async (req: Request, res: Response) => {
  res.status(201).json({ success: true, data: await createDiscount(req.body) });
});

router.patch('/:id', validate(updateDiscountSchema), async (req: Request, res: Response) => {
  const id = parseOrThrow(objectId, req.params.id);
  res.json({ success: true, data: await updateDiscount(id, req.body) });
});

export default router;