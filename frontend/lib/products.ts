import { apiGet, ApiError } from './api';
import type { ProductListItem, ProductDetail } from '@/types/product';

type ProductQuery = Record<string, string | number | undefined>;

export async function getProducts(params: ProductQuery = {}) {
  const query = new URLSearchParams(
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== '')
      .map(([key, value]) => [key, String(value)])
  ).toString();

  return apiGet<ProductListItem[]>(`/products${query ? `?${query}` : ''}`);
}

// Returns null if the product doesn't exist, so the page can show a 404
export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  try {
    const res = await apiGet<ProductDetail>(`/products/${encodeURIComponent(slug)}`);
    return res.data;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}