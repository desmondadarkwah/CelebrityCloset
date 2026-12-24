import { cacheLife } from 'next/cache';
import { apiGet } from './api';
import type { ShippingCountry } from '@/types/checkout';

// Countries we ship to, with delivery options.
// Cached for a few minutes, so price changes in the admin show up quickly
export async function getShippingCountries(): Promise<ShippingCountry[]> {
  'use cache';
  cacheLife('minutes');

  try {
    const res = await apiGet<ShippingCountry[]>('/shipping/countries');
    return res.data;
  } catch {
    return [];
  }
}