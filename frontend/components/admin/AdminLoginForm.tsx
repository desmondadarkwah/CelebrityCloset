'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { login, logout } from '@/lib/auth';

const inputClass =
  'w-full border border-line bg-surface px-4 py-3 text-sm outline-none transition-colors focus:border-ink';

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const user = await login(email, password);

      // A valid login, but not an admin: sign them straight back out
      if (user.role !== 'admin') {
        await logout();
        setError("This account doesn't have admin access.");
        return;
      }

      router.replace('/admin');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5 border border-line bg-surface p-8">
      <div className="text-center">
        <p className="font-display text-3xl">Celebrity Closet</p>
        <p className="mt-1 flex items-center justify-center gap-1.5 text-xs uppercase tracking-[0.15em] text-muted">
          <Lock size={12} /> Admin
        </p>
      </div>

      <div>
        <label htmlFor="admin-email" className="mb-1.5 block text-xs text-muted">Email</label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="mb-1.5 block text-xs text-muted">Password</label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </div>

      {error && (
        <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-accent py-3 text-sm text-white transition-opacity disabled:opacity-50"
      >
        {submitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}