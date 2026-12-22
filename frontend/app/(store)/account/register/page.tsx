import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RegisterForm } from '@/components/account/RegisterForm';

export const metadata: Metadata = { title: 'Create an account', robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// Only allow redirects within our own site (blocks "?next=https://evil.com" tricks)
function safeNext(value: unknown): string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/account';
}

async function Form({ searchParams }: Props) {
  const sp = await searchParams;
  return <RegisterForm next={safeNext(sp.next)} />;
}

export default function RegisterPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-center font-display text-4xl">Create an account</h1>
      <p className="mt-2 text-center text-sm text-muted">See all your orders in one place.</p>
      <div className="mt-8">
        <Suspense fallback={<div className="h-72 animate-pulse bg-line" />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}