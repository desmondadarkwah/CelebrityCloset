'use client';

import { useLocale } from '@/lib/locale-store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { formatPrice, formatMoney } from '@/lib/format';

export function Price({ pence, className }: { pence: number; className?: string }) {
  const mounted = useHasMounted();
  const country = useLocale((s) => s.country);
  const rates = useLocale((s) => s.rates);
  const rate = rates[country.currency];

  // Show GBP on the server and for UK visitors (avoids hydration mismatches)
  if (!mounted || country.currency === 'GBP' || !rate) {
    return <span className={className}>{formatPrice(pence)}</span>;
  }

  return (
    <span className={className} title={`Charged as ${formatPrice(pence)}`}>
      ≈ {formatMoney(pence, country.currency, rate)}
    </span>
  );
}