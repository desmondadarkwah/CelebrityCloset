import { cacheLife } from 'next/cache';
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

// For page titles only: "men/footwear" → "Footwear · Men". Cached
export async function getCategoryTitle(path: string): Promise<string | null> {
  'use cache';
  cacheLife('hours');

  const category = await getCategoryByPath(path).catch(() => null);
  if (!category) return null;
  return [...category.breadcrumb].reverse().map((b) => b.name).join(' · ');
}