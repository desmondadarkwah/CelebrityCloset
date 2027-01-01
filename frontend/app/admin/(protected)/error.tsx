'use client';

import { useEffect } from 'react';
import Link from 'next/link';

// Admin-only error page: shows the real error message (safe, because only admins get here)
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Admin page error:', error);
  }, [error]);

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl">This admin page hit an error</h1>
      <p className="mt-2 text-sm text-muted">Copy the message below if you need help fixing it.</p>

      <pre className="mt-6 overflow-x-auto whitespace-pre-wrap border border-sale/30 bg-sale/5 p-4 text-xs text-sale">
        {error.message || 'Unknown error'}
        {error.digest && `\n\nReference: ${error.digest}`}
      </pre>

      <div className="mt-6 flex gap-3 text-sm">
        <button type="button" onClick={reset} className="bg-accent px-5 py-2.5 text-white">Try again</button>
        <Link href="/admin/products" className="border border-ink px-5 py-2.5">Back to products</Link>
      </div>
    </div>
  );
}