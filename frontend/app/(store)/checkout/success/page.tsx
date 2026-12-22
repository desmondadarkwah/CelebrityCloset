import { Suspense } from 'react';
import type { Metadata } from 'next';
import { OrderConfirmationView } from '@/components/checkout/OrderConfirmationView';

export const metadata: Metadata = {
  title: 'Order confirmed',
  robots: { index: false },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function Confirmation({ searchParams }: Props) {
  const sp = await searchParams;
  const value = (key: string) => (typeof sp[key] === 'string' ? (sp[key] as string) : undefined);

  return (
    <OrderConfirmationView
      orderId={value('order')}
      paymentIntentId={value('payment_intent')}
      redirectStatus={value('redirect_status')}
    />
  );
}

export default function CheckoutSuccessPage({ searchParams }: Props) {
  return (
    <div className="px-4 md:px-8">
      <Suspense fallback={<div className="py-24 text-center text-muted">Loading your order…</div>}>
        <Confirmation searchParams={searchParams} />
      </Suspense>
    </div>
  );
}