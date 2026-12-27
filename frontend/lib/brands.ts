import { cacheLife } from 'next/cache';
import { apiGet } from './api';
import type { BrandRef } from '@/types/product';

// Active brands, for the brand buttons on the shop page (cached a few minutes)
export async function getBrands(): Promise<BrandRef[]> {
  'use cache';
  cacheLife('minutes');

  try {
    return (await apiGet<BrandRef[]>('/brands')).data;
  } catch {
    return [];
  }
}