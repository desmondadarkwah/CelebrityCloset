import { Request, Response } from 'express';
import * as variantService from './variant.service';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';

export async function addVariant(req: Request, res: Response) {
  const productId = parseOrThrow(objectId, req.params.id);
  const product = await variantService.addVariant(productId, req.body, req.user!.userId);
  res.status(201).json({ success: true, data: product });
}

export async function updateVariant(req: Request, res: Response) {
  const productId = parseOrThrow(objectId, req.params.id);
  const variantId = parseOrThrow(objectId, req.params.variantId);
  const product = await variantService.updateVariant(productId, variantId, req.body);
  res.json({ success: true, data: product });
}