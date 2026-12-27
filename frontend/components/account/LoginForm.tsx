'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login } from '@/lib/auth';
import { useSession } from '@/lib/session-store';

const input = 'w-full border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-ink';

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const setUser = useSession((s) => s.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      setUser(await login(email, password));
      router.replace(next);
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs text-muted">Email</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className="text-xs text-muted">Password</label>
          <Link href="/account/forgot-password" className="text-xs text-muted underline underline-offset-4 hover:text-ink">
            Forgot password?
          </Link>
        </div>
        <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
      </div>

      {error && <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">{error}</p>}

      <button type="submit" disabled={submitting} className="w-full bg-accent py-3.5 text-sm text-white disabled:opacity-50">
        {submitting ? 'Signing in…' : 'Sign in'}
      </button>

      <p className="text-center text-sm text-muted">
        New here?{' '}
        <Link href={`/account/register?next=${encodeURIComponent(next)}`} className="text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </form>
  );
}