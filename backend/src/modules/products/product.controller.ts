import { Request, Response } from 'express';
import * as productService from './product.service';
import { parseOrThrow } from '../../utils/parse';
import { listProductsQuerySchema } from './product.validation';
import { objectId } from '../../utils/validation';

export async function createProduct(req: Request, res: Response) {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ success: true, data: product });
}

export async function getProductBySlug(req: Request, res: Response) {
  const product = await productService.getPublishedProductBySlug(String(req.params.slug));
  res.json({ success: true, data: product });
}

export async function listProducts(req: Request, res: Response) {
  const query = parseOrThrow(listProductsQuerySchema, req.query);
  const result = await productService.listPublishedProducts(query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
}

export async function setImages(req: Request, res: Response) {
  const productId = parseOrThrow(objectId, req.params.id);
  const product = await productService.setProductImages(productId, req.body);
  res.json({ success: true, data: product });
}