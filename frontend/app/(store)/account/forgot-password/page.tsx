'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { requestPasswordReset } from '@/lib/password-reset';

const input = 'w-full border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-ink';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setState('busy');
    setError(null);
    try {
      setMessage(await requestPasswordReset(email.trim()));
      setState('sent');
    } catch (err) {
      setError((err as Error).message);
      setState('idle');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 md:py-24">
      <h1 className="font-display text-4xl">Forgot your password?</h1>

      {state === 'sent' ? (
        <div className="mt-8 border border-line bg-surface p-6 text-sm">
          <MailCheck size={24} strokeWidth={1.5} />
          <p className="mt-3">{message}</p>
          <p className="mt-2 text-muted">The link expires in 30 minutes. Check your spam folder if you can't see it.</p>
          <Link href="/account/login" className="mt-6 inline-block underline underline-offset-4">
            Back to sign in
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-3 text-sm text-muted">Enter the email you signed up with and we'll send you a link to choose a new one.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs text-muted">Email</label>
              <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
            </div>
            {error && <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">{error}</p>}
            <button type="submit" disabled={state === 'busy'} className="w-full bg-accent py-3.5 text-sm text-white disabled:opacity-50">
              {state === 'busy' ? 'Sending…' : 'Send reset link'}
            </button>
            <p className="text-center text-sm text-muted">
              Remembered it? <Link href="/account/login" className="text-ink underline underline-offset-4">Sign in</Link>
            </p>
          </form>
        </>
      )}
    </div>
  );
}