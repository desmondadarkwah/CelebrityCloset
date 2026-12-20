import { Router, Request, Response } from 'express';
import { listEnabledCountries } from './shipping.service';

const router = Router();

router.get('/countries', async (_req: Request, res: Response) => {
  const countries = await listEnabledCountries();
  res.json({ success: true, data: countries });
});

export default router;