import { apiGet } from './api';
import type { ProductListItem } from '@/types/product';

type ProductQuery = Record<string, string | number | undefined>;

export async function getProducts(params: ProductQuery = {}) {
  const query = new URLSearchParams(
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== '')
      .map(([key, value]) => [key, String(value)])
  ).toString();

  return apiGet<ProductListItem[]>(`/products${query ? `?${query}` : ''}`);
}