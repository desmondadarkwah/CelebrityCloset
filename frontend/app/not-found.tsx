import type { Metadata } from 'next';
import Link from 'next/link';
import { NotFoundContent } from '@/components/content/NotFoundContent';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

// Addresses that match no page don't get the shop layout, so we add a simple header
export default function RootNotFound() {
  return (
    <>
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-center px-4">
          <Link href="/" className="font-display text-2xl md:text-3xl">Celebrity Closet</Link>
        </div>
      </header>
      <main className="flex-1">
        <NotFoundContent />
      </main>
    </>
  );
}