import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getShippingCountries } from '@/lib/shipping';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';

export const metadata: Metadata = {
  title: 'Checkout',
  robots: { index: false }, // keep checkout out of Google
};

async function CheckoutLoader() {
  const countries = await getShippingCountries();
  return <CheckoutForm countries={countries} />;
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Checkout</h1>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse bg-line" />}>
        <CheckoutLoader />
      </Suspense>
    </div>
  );
}