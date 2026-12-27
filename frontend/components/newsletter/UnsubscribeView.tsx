'use client';

import { useState } from 'react';
import Link from 'next/link';
import { unsubscribe } from '@/lib/newsletter';

export function UnsubscribeView({ token }: { token: string }) {
  const [state, setState] = useState<'ask' | 'busy' | 'done'>('ask');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return <p className="mt-6 text-sm text-muted">This unsubscribe link is incomplete. Please use the link from your email.</p>;
  }

  const confirm = async () => {
    setState('busy');
    setError(null);
    try {
      const result = await unsubscribe(token);
      setEmail(result.email);
      setState('done');
    } catch (err) {
      setError((err as Error).message);
      setState('ask');
    }
  };

  if (state === 'done') {
    return (
      <div className="mt-6 text-sm">
        <p>
          <strong>{email}</strong> has been unsubscribed. You won't get any more marketing emails from us.
        </p>
        <p className="mt-2 text-muted">You'll still get emails about orders you place.</p>
        <Link href="/" className="mt-6 inline-block underline underline-offset-4">
          Back to the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <p className="text-sm text-muted">Click below to stop receiving our newsletter.</p>
      {error && <p role="alert" className="mt-4 text-sm text-sale">{error}</p>}
      <button type="button" onClick={confirm} disabled={state === 'busy'} className="mt-6 bg-accent px-6 py-3 text-sm text-white disabled:opacity-50">
        {state === 'busy' ? 'Unsubscribing…' : 'Unsubscribe'}
      </button>
    </div>
  );
}