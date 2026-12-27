import { Router, Request, Response } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import { getNewsletterSummary, adminUnsubscribe, exportSubscribersCsv } from './newsletter.service';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getNewsletterSummary() });
});

router.post('/:id/unsubscribe', async (req: Request, res: Response) => {
  await adminUnsubscribe(parseOrThrow(objectId, req.params.id));
  res.json({ success: true, data: null });
});

router.get('/export', async (_req: Request, res: Response) => {
  const csv = await exportSubscribersCsv();
  const date = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="subscribers-${date}.csv"`);
  res.send(csv);
});

export default router;