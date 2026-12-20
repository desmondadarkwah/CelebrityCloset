'use client';

import { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { useLocale, type Country } from '@/lib/locale-store';
import { useHasMounted } from '@/hooks/useHasMounted';

export function CountrySelector() {
  const [open, setOpen] = useState(false);
  const mounted = useHasMounted();
  const { country, countries, setCountry } = useLocale();
  const current = mounted ? country : countries[0];

  const choose = (c: Country) => {
    setCountry(c);
    // Match the size system to the country (used by the size toggle)
    try {
      localStorage.setItem('cc-size-region', c.sizeRegion);
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Shipping to ${current.name}. Change country`}
        className="flex h-10 items-center gap-1 rounded-full px-3 text-sm transition-colors hover:bg-ink/5"
      >
        {current.code} · {current.currency}
        <ChevronDown size={14} strokeWidth={1.5} />
      </button>

      {open && (
        <>
          {/* Invisible layer: click anywhere outside to close */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <ul
            role="listbox"
            aria-label="Choose your country"
            className="absolute right-0 z-50 mt-2 max-h-80 w-64 overflow-y-auto border border-line bg-surface py-2 shadow-lg"
          >
            <li className="px-4 pb-2 text-xs uppercase tracking-[0.15em] text-muted">Shipping to</li>
            {countries.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={c.code === current.code}
                  onClick={() => choose(c)}
                  className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-ink/5"
                >
                  <span>{c.name}</span>
                  <span className="flex items-center gap-2 text-muted">
                    {c.currency}
                    {c.code === current.code && <Check size={14} className="text-ink" />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}