'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { subscribe } from '@/lib/newsletter';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setState('busy');
    setError(null);
    try {
      await subscribe(email.trim());
      setState('done');
    } catch (err) {
      setError((err as Error).message);
      setState('idle');
    }
  };

  if (state === 'done') {
    return (
      <p className="mt-3 flex items-center gap-2 text-sm" role="status">
        <Check size={16} strokeWidth={1.5} /> Thanks, you're on the list.
      </p>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-3 flex border border-ink">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted"
        />
        <button type="submit" disabled={state === 'busy'} className="bg-ink px-5 text-sm text-paper disabled:opacity-60">
          {state === 'busy' ? '…' : 'Sign up'}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-xs text-sale">
          {error}
        </p>
      )}
      <p className="mt-2 text-xs text-muted">
        New drops and offers, now and then. Unsubscribe any time. See our{' '}
        <Link href="/legal/privacy" className="underline underline-offset-2 hover:text-ink">
          privacy policy
        </Link>
        .
      </p>
    </>
  );
}