'use client';

import Link from 'next/link';
import { useSession } from '@/lib/session-store';

// While checkout is paused: customers see "opening soon", signed-in admins can still test
export function CheckoutGate({ paused, children }: { paused: boolean; children: React.ReactNode }) {
  const user = useSession((s) => s.user);
  const loaded = useSession((s) => s.loaded);

  if (!paused) return <>{children}</>;

  if (!loaded) return <div className="mt-8 h-96 animate-pulse bg-line" />;

  if (user?.role === 'admin') {
    return (
      <>
        <p className="mt-6 border border-gold/40 bg-gold/10 px-4 py-3 text-sm">
          <strong className="font-medium">Checkout is paused for customers.</strong> You can test it because you're
          signed in as an admin. Use Stripe's test card <span className="font-mono">4242 4242 4242 4242</span>.
        </p>
        {children}
      </>
    );
  }

  return (
    <div className="mt-8 border border-line bg-surface p-10 text-center">
      <p className="font-display text-3xl">We're opening soon</p>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted">
        We're putting the finishing touches to the shop, so orders aren't being taken just yet. Your bag is saved on
        this device, so check back soon.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
        <Link href="/shop/new-in" className="bg-accent px-6 py-3 text-white">Keep browsing</Link>
        <Link href="/contact" className="border border-ink px-6 py-3 hover:bg-ink hover:text-paper">Contact us</Link>
      </div>
    </div>
  );
}