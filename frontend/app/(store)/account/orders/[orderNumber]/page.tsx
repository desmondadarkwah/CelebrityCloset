import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MyOrderView } from '@/components/account/MyOrderView';

export const metadata: Metadata = { title: 'Your order', robots: { index: false } };

type Props = { params: Promise<{ orderNumber: string }> };

// Reads the order number on the server, then hands it to the browser part
async function Content({ params }: Props) {
  const { orderNumber } = await params;
  return <MyOrderView orderNumber={decodeURIComponent(orderNumber)} />;
}

export default function MyOrderPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 md:px-8">
          <div className="mt-10 h-64 animate-pulse bg-line" />
        </div>
      }
    >
      <Content params={params} />
    </Suspense>
  );
}