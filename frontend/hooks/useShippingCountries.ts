'use client';

import { useEffect, useState } from 'react';
import type { ShippingCountry } from '@/types/checkout';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

// Loaded once per visit and shared by every component that asks
let cached: ShippingCountry[] | null = null;
let pending: Promise<ShippingCountry[]> | null = null;

export function useShippingCountries() {
  const [countries, setCountries] = useState<ShippingCountry[] | null>(cached);

  useEffect(() => {
    if (cached) return;
    pending ??= fetch(`${API}/shipping/countries`)
      .then((r) => r.json())
      .then((json) => (cached = json?.data ?? []))
      .catch(() => {
        pending = null; // try again next time
        return [];
      });
    pending.then(setCountries);
  }, []);

  return countries;
}