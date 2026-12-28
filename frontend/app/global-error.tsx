'use client';

import './globals.css';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-GB">
      <body className="flex min-h-screen items-center justify-center bg-paper px-4 text-center text-ink">
        <div className="max-w-md">
          <p className="font-serif text-3xl">Celebrity Closet</p>
          <h1 className="mt-8 text-xl">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted">Please try again in a moment.</p>
          <button type="button" onClick={reset} className="mt-6 bg-accent px-6 py-3 text-sm text-white">
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}