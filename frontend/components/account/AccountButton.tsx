'use client';

import Link from 'next/link';
import { User } from 'lucide-react';
import { useSession } from '@/lib/session-store';

const iconButton =
  'relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/5';

export function AccountButton({ className = '' }: { className?: string }) {
  const user = useSession((s) => s.user);

  if (user) {
    return (
      <Link href="/account" aria-label="My account" className={`${iconButton} ${className}`}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs text-paper">
          {user.name.charAt(0).toUpperCase()}
        </span>
      </Link>
    );
  }

  return (
    <Link href="/account/login" aria-label="Sign in" className={`${iconButton} ${className}`}>
      <User size={20} strokeWidth={1.5} />
    </Link>
  );
}