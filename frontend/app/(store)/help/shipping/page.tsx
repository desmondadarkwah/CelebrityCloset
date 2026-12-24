import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { getShippingCountries } from '@/lib/shipping';
import { formatPrice } from '@/lib/format';
import { SITE } from '@/lib/site';
import type { ShippingCountry } from '@/types/checkout';

export const metadata: Metadata = {
  title: 'Delivery',
  description: 'Delivery prices, times and destinations for Celebrity Closet orders.',
};

type Method = ShippingCountry['zone']['methods'][number];

const days = (m: Method) =>
  m.minDays === m.maxDays ? `${m.minDays} working day${m.minDays === 1 ? '' : 's'}` : `${m.minDays}–${m.maxDays} working days`;

// Live prices from the shipping zones. Countries with the same options are grouped together
async function DeliveryRates() {
  const countries = await getShippingCountries();

  const groups = new Map<string, { countries: string[]; methods: Method[] }>();
  for (const c of countries) {
    const key = c.zone.methods.map((m) => `${m.code}:${m.price}:${m.freeOver ?? ''}`).join('|');
    const group = groups.get(key) ?? { countries: [], methods: c.zone.methods };
    group.countries.push(c.name);
    groups.set(key, group);
  }

  return (
    <div className="mt-6 space-y-4">
      {[...groups.values()].map((g) => (
        <div key={g.countries.join()} className="border border-line bg-surface">
          <p className="border-b border-line px-5 py-3 text-sm font-medium">{g.countries.join(', ')}</p>
          <table className="w-full text-sm">
            <tbody>
              {g.methods.map((m) => (
                <tr key={m.code} className="border-b border-line last:border-0">
                  <td className="px-5 py-3">{m.name}</td>
                  <td className="px-5 py-3 text-muted">{days(m)}</td>
                  <td className="px-5 py-3 text-right">
                    {formatPrice(m.price)}
                    {m.freeOver != null && (
                      <span className="block text-xs text-muted">Free over {formatPrice(m.freeOver)}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

export default function DeliveryPage() {
  return (
    <ContentPage
      eyebrow="Help"
      title="Delivery"
      intro={`We ship from the UK. Orders are packed and dispatched within ${SITE.dispatchWithin}.`}
    >
      <h2>Prices and times</h2>
      <p>Delivery times are counted from dispatch, in working days (Monday to Friday, excluding UK bank holidays).</p>
      <Suspense fallback={<div className="mt-6 h-40 animate-pulse bg-line" />}>
        <DeliveryRates />
      </Suspense>
      <p>
        Don't see your country? <Link href="/contact">Get in touch</Link> and we'll see what we can do.
      </p>

      <h2>Tracking your order</h2>
      <p>
        When your order ships, we email you the carrier and tracking number. You can follow it any time on our{' '}
        <Link href="/track-order">Track your order</Link> page, or in your account if you have one.
      </p>

      <h2>Orders outside the UK</h2>
      <p>
        Prices are charged in pounds sterling (GBP). Prices shown in other currencies are a guide only, and your bank
        may apply its own exchange rate.
      </p>
      <p>
        Your country may charge <strong>import duties, taxes or handling fees</strong> when the parcel arrives. These
        aren't included in our prices and are paid by the recipient. If they're refused, the parcel may be returned to
        us, and the return cost may be deducted from your refund.
      </p>

      <h2>Packaging</h2>
      <p>
        Every order is packed by hand. Sneakers stay in their original boxes, and we pack fragrances and gift sets with
        extra protection.
      </p>
    </ContentPage>
  );
}