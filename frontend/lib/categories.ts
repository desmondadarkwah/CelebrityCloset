import { apiGet, ApiError } from './api';
import type { ResolvedCategory } from '@/types/category';

export async function getCategoryByPath(path: string): Promise<ResolvedCategory | null> {
  try {
    const res = await apiGet<ResolvedCategory>(
      `/categories/resolve?path=${encodeURIComponent(path)}`
    );
    return res.data;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}