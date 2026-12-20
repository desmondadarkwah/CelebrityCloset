import { Request, Response } from 'express';
import * as inventoryService from './inventory.service';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';

export async function adjustStock(req: Request, res: Response) {
  const variantId = parseOrThrow(objectId, req.params.variantId);
  const result = await inventoryService.adjustStock(variantId, req.body, req.user!.userId);
  res.json({ success: true, data: result });
}

export async function getLogs(req: Request, res: Response) {
  const variantId = parseOrThrow(objectId, req.params.variantId);
  const logs = await inventoryService.getVariantLogs(variantId);
  res.json({ success: true, data: logs });
}