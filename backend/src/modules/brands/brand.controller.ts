import { Request, Response } from 'express';
import * as brandService from './brand.service';

export async function getBrands(_req: Request, res: Response) {
  const brands = await brandService.listBrands();
  res.json({ success: true, data: brands });
}

export async function createBrand(req: Request, res: Response) {
  const brand = await brandService.createBrand(req.body);
  res.status(201).json({ success: true, data: brand });
}