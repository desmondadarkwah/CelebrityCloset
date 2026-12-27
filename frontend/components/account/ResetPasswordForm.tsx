'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { resetPassword } from '@/lib/password-reset';

const input = 'w-full border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-ink';

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <p className="mt-6 text-sm text-muted">
        This reset link is incomplete. <Link href="/account/forgot-password" className="text-ink underline underline-offset-4">Request a new one</Link>.
      </p>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) return setError("The two passwords don't match.");
    setState('busy');
    try {
      await resetPassword(token, password);
      setState('done');
    } catch (err) {
      setError((err as Error).message);
      setState('idle');
    }
  };

  if (state === 'done') {
    return (
      <div className="mt-8 border border-line bg-surface p-6 text-sm">
        <CheckCircle2 size={24} strokeWidth={1.5} />
        <p className="mt-3">Your password has been changed.</p>
        <Link href="/account/login" className="mt-6 inline-block bg-accent px-6 py-3 text-white">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs text-muted">New password</label>
        <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        <p className="mt-1.5 text-xs text-muted">Use the same rules as when you signed up (at least 8 characters, with letters and a number).</p>
      </div>
      <div>
        <label htmlFor="confirm" className="mb-1.5 block text-xs text-muted">Confirm new password</label>
        <input id="confirm" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} />
      </div>
      {error && (
        <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}{' '}
          {error.includes('expired') && (
            <Link href="/account/forgot-password" className="underline underline-offset-4">Request a new link</Link>
          )}
        </p>
      )}
      <button type="submit" disabled={state === 'busy'} className="w-full bg-accent py-3.5 text-sm text-white disabled:opacity-50">
        {state === 'busy' ? 'Saving…' : 'Change password'}
      </button>
    </form>
  );
}