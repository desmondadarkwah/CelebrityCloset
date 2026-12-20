import { Request, Response } from 'express';
import * as categoryService from './category.service';
import { z } from 'zod';
import { parseOrThrow } from '../../utils/parse';

export async function getCategories(_req: Request, res: Response) {
  const tree = await categoryService.getCategoryTree();
  res.json({ success: true, data: tree });
}

export async function createCategory(req: Request, res: Response) {
  const category = await categoryService.createCategory(req.body);
  res.status(201).json({ success: true, data: category });
}

export async function getCategoryByPath(req: Request, res: Response) {
  const path = parseOrThrow(z.string().trim().min(1).max(200), req.query.path);
  const category = await categoryService.getCategoryByPath(path);
  res.json({ success: true, data: category });
}