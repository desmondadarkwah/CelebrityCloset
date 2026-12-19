import { Request, Response } from 'express';
import * as categoryService from './category.service';

export async function getCategories(_req: Request, res: Response) {
  const tree = await categoryService.getCategoryTree();
  res.json({ success: true, data: tree });
}

export async function createCategory(req: Request, res: Response) {
  const category = await categoryService.createCategory(req.body);
  res.status(201).json({ success: true, data: category });
}