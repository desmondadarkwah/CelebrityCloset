import type { Metadata } from 'next';
import { Suspense } from 'react';
import { UnsubscribeView } from '@/components/newsletter/UnsubscribeView';

export const metadata: Metadata = { title: 'Unsubscribe', robots: { index: false } };

type Props = { searchParams: Promise<{ token?: string | string[] }> };

async function Content({ searchParams }: Props) {
  const raw = (await searchParams).token;
  const token = Array.isArray(raw) ? raw[0] : raw ?? '';
  return <UnsubscribeView token={token} />;
}

export default function UnsubscribePage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center md:px-8">
      <h1 className="font-display text-4xl">Unsubscribe</h1>
      <Suspense fallback={<div className="mx-auto mt-6 h-10 w-40 animate-pulse bg-line" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}