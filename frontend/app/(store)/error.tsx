'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';

export default function StoreError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // Shows up in the browser console (and in error monitoring later)
  useEffect(() => {
    console.error('Page error:', error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center md:py-28">
      <h1 className="font-display text-4xl">Something went wrong</h1>
      <p className="mt-3 text-sm text-muted">
        We couldn't load this page. It's usually temporary, so please try again in a moment. Your bag is safe.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="flex items-center gap-2 bg-accent px-6 py-3 text-sm text-white">
          <RotateCcw size={14} /> Try again
        </button>
        <Link href="/" className="border border-ink px-6 py-3 text-sm transition-colors hover:bg-ink hover:text-paper">
          Go to homepage
        </Link>
      </div>

      <p className="mt-8 text-xs text-muted">
        Still not working? <Link href="/contact" className="underline underline-offset-4">Contact us</Link>
        {error.digest && <> and quote reference <span className="font-mono">{error.digest}</span></>}.
      </p>
    </div>
  );
}