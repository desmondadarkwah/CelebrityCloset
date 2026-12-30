import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getShippingCountries } from '@/lib/shipping';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { CheckoutGate } from '@/components/checkout/CheckoutGate';

export const metadata: Metadata = {
  title: 'Checkout',
  robots: { index: false }, // keep checkout out of Google
};

// CHECKOUT_ENABLED=false in the frontend settings shows "We're opening soon" to customers.
// (The backend has the same switch, which is the one that actually blocks orders.)
const paused = process.env.CHECKOUT_ENABLED === 'false';

async function CheckoutLoader() {
  const countries = await getShippingCountries();
  return <CheckoutForm countries={countries} />;
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Checkout</h1>
      <CheckoutGate paused={paused}>
        <Suspense fallback={<div className="mt-8 h-96 animate-pulse bg-line" />}>
          <CheckoutLoader />
        </Suspense>
      </CheckoutGate>
    </div>
  );
}