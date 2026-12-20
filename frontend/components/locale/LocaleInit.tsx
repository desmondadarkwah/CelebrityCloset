'use client';

import { useEffect } from 'react';
import { useLocale, type Country } from '@/lib/locale-store';

export function LocaleInit({ countries, rates }: { countries: Country[]; rates: Record<string, number> }) {
  const init = useLocale((s) => s.init);
  useEffect(() => init(countries, rates), [init, countries, rates]);
  return null; // renders nothing, just loads data into the store
}