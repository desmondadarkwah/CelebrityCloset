'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import { register } from '@/lib/auth';
import { useSession } from '@/lib/session-store';

const input = 'w-full border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-ink';

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const setUser = useSession((s) => s.setUser);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Same rules as the backend, shown live so there are no surprises
  const rules = [
    { label: 'At least 8 characters', ok: password.length >= 8 },
    { label: 'A letter', ok: /[A-Za-z]/.test(password) },
    { label: 'A number', ok: /\d/.test(password) },
  ];
  const passwordOk = rules.every((r) => r.ok);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!passwordOk) return setError('Please choose a stronger password.');
    setSubmitting(true);
    setError(null);
    try {
      setUser(await register(name.trim(), email.trim(), password));
      router.replace(next);
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="mb-1.5 block text-xs text-muted">Full name</label>
        <input id="name" required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs text-muted">Email</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs text-muted">Password</label>
        <input id="password" type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        <ul className="mt-2 space-y-1">
          {rules.map((r) => (
            <li key={r.label} className={`flex items-center gap-1.5 text-xs ${r.ok ? 'text-ink' : 'text-muted'}`}>
              <Check size={12} className={r.ok ? 'opacity-100' : 'opacity-20'} /> {r.label}
            </li>
          ))}
        </ul>
      </div>

      {error && <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">{error}</p>}

      <button type="submit" disabled={submitting} className="w-full bg-accent py-3.5 text-sm text-white disabled:opacity-50">
        {submitting ? 'Creating account…' : 'Create account'}
      </button>

      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  );
}