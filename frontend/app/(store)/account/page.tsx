'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, ChevronRight, Package } from 'lucide-react';
import { useSession } from '@/lib/session-store';
import { getMyOrders } from '@/lib/account';
import { formatPrice } from '@/lib/format';
import { ReviewableItems } from '@/components/account/ReviewableItems';
import type { MyOrderSummary } from '@/types/account';

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function AccountPage() {
  const router = useRouter();
  const { user, loaded, signOut } = useSession();
  const [orders, setOrders] = useState<MyOrderSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Signed out? Go to sign in, then come back here
  useEffect(() => {
    if (loaded && !user) router.replace('/account/login?next=/account');
  }, [loaded, user, router]);

  useEffect(() => {
    if (user) getMyOrders().then(setOrders).catch((err) => setError(err.message));
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (!loaded || !user) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted">Loading your account…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl md:text-5xl">Hello, {user.name.split(' ')[0]}</h1>
          <p className="mt-2 text-sm text-muted">{user.email}</p>
        </div>
        <button type="button" onClick={handleSignOut} className="flex items-center gap-2 text-sm text-muted hover:text-ink">
          <LogOut size={16} strokeWidth={1.5} /> Sign out
        </button>
      </div>

      {/* Delivered items not yet reviewed (hidden when there are none) */}
      <ReviewableItems />

      <h2 className="mt-12 text-xs uppercase tracking-[0.15em] text-muted">Your orders</h2>

      {error && <p className="mt-4 text-sm text-sale">{error}</p>}

      {orders === null && !error && <div className="mt-4 h-24 animate-pulse bg-line" />}

      {orders?.length === 0 && (
        <div className="mt-4 border border-line bg-surface p-10 text-center">
          <Package size={28} strokeWidth={1.25} className="mx-auto text-muted" />
          <p className="mt-3 text-sm text-muted">You haven't placed an order yet.</p>
          <Link href="/shop/new-in" className="mt-5 inline-block bg-accent px-6 py-3 text-sm text-white">
            Start shopping
          </Link>
        </div>
      )}

      {orders && orders.length > 0 && (
        <ul className="mt-4 space-y-3">
          {orders.map((o) => (
            <li key={o.orderNumber}>
              <Link
                href={`/account/orders/${o.orderNumber}`}
                className="flex items-center gap-4 border border-line bg-surface p-4 transition-colors hover:border-ink"
              >
                <div className="flex -space-x-3">
                  {o.images.map((img, i) => (
                    <div key={i} className="relative aspect-[4/5] w-12 overflow-hidden border-2 border-surface bg-paper">
                      <Image src={img} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                  ))}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium">{o.statusLabel}</p>
                  <p className="truncate text-muted">
                    {o.orderNumber} · {o.itemCount} {o.itemCount === 1 ? 'item' : 'items'} · {formatPrice(o.total)}
                  </p>
                  <p className="text-xs text-muted">{dateFmt.format(new Date(o.createdAt))}</p>
                </div>
                <ChevronRight size={18} strokeWidth={1.5} className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}