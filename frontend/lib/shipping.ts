import { cacheLife } from 'next/cache';
import { apiGet } from './api';
import type { ShippingCountry } from '@/types/checkout';

// Countries we ship to, with delivery options (cached for an hour)
export async function getShippingCountries(): Promise<ShippingCountry[]> {
  'use cache';
  cacheLife('hours');

  try {
    const res = await apiGet<ShippingCountry[]>('/shipping/countries');
    return res.data;
  } catch {
    return [];
  }
}