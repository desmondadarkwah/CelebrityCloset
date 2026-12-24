import { Router, Request, Response } from 'express';
import { validate } from '../../middleware/validate';
import { requireAuth, requireRole } from '../../middleware/auth';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import {
  createZoneSchema,
  updateZoneSchema,
  createCountrySchema,
  updateCountrySchema,
} from './shipping.validation';
import {
  listZonesForAdmin,
  createZone,
  updateZone,
  createCountry,
  updateCountry,
} from './shipping.service';

const router = Router();

router.use(requireAuth, requireRole('admin'));

// Zones (with their countries)
router.get('/zones', async (_req: Request, res: Response) => {
  res.json({ success: true, data: await listZonesForAdmin() });
});

router.post('/zones', validate(createZoneSchema), async (req: Request, res: Response) => {
  res.status(201).json({ success: true, data: await createZone(req.body) });
});

router.patch('/zones/:id', validate(updateZoneSchema), async (req: Request, res: Response) => {
  const id = parseOrThrow(objectId, req.params.id);
  res.json({ success: true, data: await updateZone(id, req.body) });
});

// Countries
router.post('/countries', validate(createCountrySchema), async (req: Request, res: Response) => {
  res.status(201).json({ success: true, data: await createCountry(req.body) });
});

router.patch('/countries/:id', validate(updateCountrySchema), async (req: Request, res: Response) => {
  const id = parseOrThrow(objectId, req.params.id);
  res.json({ success: true, data: await updateCountry(id, req.body) });
});

export default router;