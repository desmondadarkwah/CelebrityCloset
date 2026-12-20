import { cacheLife } from 'next/cache';
import { apiGet } from './api';
import { DEFAULT_COUNTRY, type Country } from './locale-store';

export async function getLocaleData(): Promise<{ countries: Country[]; rates: Record<string, number> }> {
  'use cache';
  cacheLife('hours');

  try {
    const [countriesRes, ratesRes] = await Promise.all([
      apiGet<Country[]>('/shipping/countries'),
      apiGet<{ rates: Record<string, number> }>('/currency/rates'),
    ]);

    return {
      countries: countriesRes.data.map(({ code, name, currency, sizeRegion }) => ({
        code,
        name,
        currency,
        sizeRegion,
      })),
      rates: ratesRes.data.rates,
    };
  } catch {
    // If the API is unreachable, the site still works in GBP
    return { countries: [DEFAULT_COUNTRY], rates: { GBP: 1 } };
  }
}