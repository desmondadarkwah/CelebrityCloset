import { Suspense } from 'react';
import type { Metadata } from 'next';
import { TrackOrderView } from '@/components/tracking/TrackOrderView';

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'Check the status and delivery progress of your Celebrity Closet order.',
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function Tracking({ searchParams }: Props) {
  const sp = await searchParams;
  const value = (key: string) => (typeof sp[key] === 'string' ? (sp[key] as string) : undefined);

  return <TrackOrderView initialOrder={value('order')} initialEmail={value('email')} />;
}

export default function TrackOrderPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-4xl md:text-5xl">Track your order</h1>
        <p className="mt-3 text-muted">
          Enter your order number (it starts with CC-) and the email you used at checkout.
        </p>
      </div>
      <div className="mt-8">
        <Suspense fallback={<div className="mx-auto h-40 max-w-3xl animate-pulse bg-line" />}>
          <Tracking searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}