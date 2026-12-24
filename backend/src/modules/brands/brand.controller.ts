import { Request, Response } from 'express';
import * as brandService from './brand.service';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';

export async function getBrands(_req: Request, res: Response) {
  const brands = await brandService.listBrands();
  res.json({ success: true, data: brands });
}

export async function getAdminBrands(_req: Request, res: Response) {
  const brands = await brandService.listAdminBrands();
  res.json({ success: true, data: brands });
}

export async function createBrand(req: Request, res: Response) {
  const brand = await brandService.createBrand(req.body);
  res.status(201).json({ success: true, data: brand });
}

export async function updateBrand(req: Request, res: Response) {
  const id = parseOrThrow(objectId, req.params.id);
  const brand = await brandService.updateBrand(id, req.body);
  res.json({ success: true, data: brand });
}

export async function deleteBrand(req: Request, res: Response) {
  const id = parseOrThrow(objectId, req.params.id);
  await brandService.deleteBrand(id);
  res.json({ success: true, data: null });
}