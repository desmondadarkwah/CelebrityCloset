import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/account/ResetPasswordForm';

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } };

type Props = { searchParams: Promise<{ token?: string | string[] }> };

async function Content({ searchParams }: Props) {
  const raw = (await searchParams).token;
  const token = Array.isArray(raw) ? raw[0] : raw ?? '';
  return <ResetPasswordForm token={token} />;
}

export default function ResetPasswordPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 md:py-24">
      <h1 className="font-display text-4xl">Choose a new password</h1>
      <Suspense fallback={<div className="mt-8 h-48 animate-pulse bg-line" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}