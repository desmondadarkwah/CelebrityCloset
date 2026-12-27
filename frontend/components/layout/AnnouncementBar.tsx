import { getShippingCountries } from '@/lib/shipping';
import { formatPrice } from '@/lib/format';

// Reads the real UK free-delivery threshold from the admin's Shipping settings
export async function AnnouncementBar() {
  const countries = await getShippingCountries();
  const uk = countries.find((c) => c.code === 'GB');
  const thresholds = (uk?.zone.methods ?? []).map((m) => m.freeOver).filter((n): n is number => n != null);
  const threshold = thresholds.length ? Math.min(...thresholds) : null;

  return (
    <div className="bg-ink py-2 text-center text-xs tracking-wide text-paper">
      {threshold != null ? `Free UK delivery on orders over ${formatPrice(threshold)}` : 'Fast, tracked UK delivery'}
      {' · '}Authenticity guaranteed
    </div>
  );
}