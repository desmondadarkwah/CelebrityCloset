import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SizeRegion = 'UK' | 'EU' | 'US';

export interface Country {
  code: string;
  name: string;
  currency: string;
  sizeRegion: SizeRegion;
}

export const DEFAULT_COUNTRY: Country = {
  code: 'GB',
  name: 'United Kingdom',
  currency: 'GBP',
  sizeRegion: 'UK',
};

interface LocaleState {
  country: Country;
  countries: Country[];
  rates: Record<string, number>;
  setCountry: (country: Country) => void;
  init: (countries: Country[], rates: Record<string, number>) => void;
}

export const useLocale = create<LocaleState>()(
  persist(
    (set) => ({
      country: DEFAULT_COUNTRY,
      countries: [DEFAULT_COUNTRY],
      rates: { GBP: 1 },
      setCountry: (country) => set({ country }),
      init: (countries, rates) => set({ countries, rates }),
    }),
    {
      name: 'cc-locale',
      partialize: (state) => ({ country: state.country }), // only remember the choice
    }
  )
);