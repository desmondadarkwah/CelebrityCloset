import { Request, Response } from 'express';
import * as productService from './product.service';
import { parseOrThrow } from '../../utils/parse';
import { objectId } from '../../utils/validation';
import { listProductsQuerySchema, adminListQuerySchema } from './product.validation';

// ---------- PUBLIC ----------

export async function listProducts(req: Request, res: Response) {
  const query = parseOrThrow(listProductsQuerySchema, req.query);
  const result = await productService.listPublishedProducts(query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
}

export async function getProductBySlug(req: Request, res: Response) {
  const product = await productService.getPublishedProductBySlug(String(req.params.slug));
  res.json({ success: true, data: product });
}

// ---------- ADMIN ----------

export async function listAdminProducts(req: Request, res: Response) {
  const query = parseOrThrow(adminListQuerySchema, req.query);
  const result = await productService.listAdminProducts(query);
  res.json({ success: true, data: result.items, pagination: result.pagination });
}

export async function getAdminProduct(req: Request, res: Response) {
  const productId = parseOrThrow(objectId, req.params.id);
  const product = await productService.getProductById(productId);
  res.json({ success: true, data: product });
}

export async function createProduct(req: Request, res: Response) {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ success: true, data: product });
}

export async function updateProduct(req: Request, res: Response) {
  const productId = parseOrThrow(objectId, req.params.id);
  const product = await productService.updateProduct(productId, req.body);
  res.json({ success: true, data: product });
}

export async function setImages(req: Request, res: Response) {
  const productId = parseOrThrow(objectId, req.params.id);
  const product = await productService.setProductImages(productId, req.body);
  res.json({ success: true, data: product });
}