'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { listOrders } from '@/lib/admin-orders';
import { formatPrice } from '@/lib/format';
import { StatusBadge } from '@/components/admin/StatusBadge';
import type { AdminOrderListItem, OrderStatus, Pagination } from '@/types/admin';

const TABS: { label: string; status?: OrderStatus }[] = [
  { label: 'All' },
  { label: 'To prepare', status: 'paid' },
  { label: 'Preparing', status: 'processing' },
  { label: 'Shipped', status: 'shipped' },
  { label: 'Delivered', status: 'delivered' },
  { label: 'Returns', status: 'return_requested' },
  { label: 'Refunded', status: 'refunded' },
  { label: 'Cancelled', status: 'cancelled' },
];

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function AdminOrdersPage() {
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // the search actually applied
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<AdminOrderListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listOrders({ page, status, q: query || undefined });
      setOrders(res.data);
      setPagination(res.pagination ?? null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page, status, query]);

  useEffect(() => {
    load();
  }, [load]);

  const chooseTab = (s?: OrderStatus) => {
    setStatus(s);
    setPage(1);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setQuery(search.trim());
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-4xl">Orders</h1>

      {/* Search */}
      <form onSubmit={handleSearch} className="mt-6 flex max-w-md border border-line bg-surface">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Order number (CC-000123) or customer email"
          className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm outline-none"
        />
        <button type="submit" aria-label="Search orders" className="px-4">
          <Search size={16} strokeWidth={1.5} />
        </button>
      </form>

      {/* Status tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-line pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => chooseTab(tab.status)}
            className={`whitespace-nowrap px-3 py-1.5 text-sm ${
              status === tab.status ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 text-sm text-sale">{error}</p>}

      {/* Orders */}
      <div className="mt-4 border border-line bg-surface">
        {loading ? (
          <p className="p-6 text-sm text-muted">Loading orders…</p>
        ) : orders.length === 0 ? (
          <p className="p-6 text-sm text-muted">No orders here.</p>
        ) : (
          <ul className="divide-y divide-line">
            {orders.map((o) => {
              const itemCount = o.items.reduce((n, i) => n + i.quantity, 0);
              return (
                <li key={o._id}>
                  <Link
                    href={`/admin/orders/${o._id}`}
                    className="grid grid-cols-2 gap-2 px-4 py-4 text-sm transition-colors hover:bg-paper md:grid-cols-[1fr_1.5fr_1fr_auto_auto] md:items-center md:gap-4"
                  >
                    <div>
                      <p className="font-medium">{o.orderNumber}</p>
                      <p className="text-xs text-muted">{dateFmt.format(new Date(o.createdAt))}</p>
                    </div>
                    <div className="text-right md:text-left">
                      <p>{o.shippingAddress.fullName}</p>
                      <p className="truncate text-xs text-muted">{o.email}</p>
                    </div>
                    <p className="text-muted">
                      {itemCount} {itemCount === 1 ? 'item' : 'items'} · {o.shippingAddress.country}
                    </p>
                    <p className="text-right font-medium">{formatPrice(o.total)}</p>
                    <div className="col-span-2 md:col-span-1 md:text-right">
                      <StatusBadge status={o.status} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-muted">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} orders
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex items-center border border-line px-3 py-1.5 disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="flex items-center border border-line px-3 py-1.5 disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}