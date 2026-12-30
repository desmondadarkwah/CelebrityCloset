'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useSession } from '@/lib/session-store';
import { getMyOrder } from '@/lib/account';
import { TrackingDetails } from '@/components/tracking/TrackingDetails';
import type { MyOrderDetail } from '@/types/account';

export function MyOrderView({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const { user, loaded } = useSession();
  const [order, setOrder] = useState<MyOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Signed out? Go to sign in, then come back to this order
  useEffect(() => {
    if (loaded && !user) router.replace(`/account/login?next=/account/orders/${orderNumber}`);
  }, [loaded, user, router, orderNumber]);

  const load = useCallback(() => {
    getMyOrder(orderNumber).then(setOrder).catch((err) => setError(err.message));
  }, [orderNumber]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-8">
      <Link href="/account" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} /> Your orders
      </Link>

      <div className="mt-6">
        {error && <p className="text-sm text-sale">{error}</p>}
        {!order && !error && <div className="h-64 animate-pulse bg-line" />}
        {order && <TrackingDetails info={order} email={order.email} onRefresh={load} />}
      </div>
    </div>
  );
}