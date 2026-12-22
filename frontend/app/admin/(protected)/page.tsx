'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { useAdminUser } from '@/components/admin/AdminShell';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { getDashboardStats, type DashboardStats } from '@/lib/admin-stats';
import { formatPrice } from '@/lib/format';

const timeFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function StatCard({
  label,
  value,
  sub,
  href,
  highlight,
}: {
  label: string;
  value: string;
  sub?: string;
  href?: string;
  highlight?: boolean;
}) {
  const content = (
    <div className={`h-full border p-5 transition-colors ${highlight ? 'border-ink bg-ink text-paper' : 'border-line bg-surface'} ${href ? 'hover:border-ink' : ''}`}>
      <p className={`text-xs uppercase tracking-[0.15em] ${highlight ? 'text-paper/70' : 'text-muted'}`}>{label}</p>
      <p className="mt-2 font-display text-3xl">{value}</p>
      {sub && <p className={`mt-1 text-xs ${highlight ? 'text-paper/70' : 'text-muted'}`}>{sub}</p>}
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

export default function AdminDashboardPage() {
  const user = useAdminUser();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboardStats().then(setStats).catch((err) => setError(err.message));
  }, []);

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-4xl">Welcome back, {user?.name.split(' ')[0]}</h1>

      {error && <p className="mt-6 text-sm text-sale">{error}</p>}
      {!stats && !error && <p className="mt-6 text-sm text-muted">Loading…</p>}

      {stats && (
        <>
          {/* Key numbers */}
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Today"
              value={formatPrice(stats.today.total)}
              sub={`${stats.today.count} ${stats.today.count === 1 ? 'order' : 'orders'}`}
            />
            <StatCard
              label="Last 30 days"
              value={formatPrice(stats.last30Days.total)}
              sub={`${stats.last30Days.count} orders`}
            />
            <StatCard
              label="To prepare"
              value={String(stats.toPrepare)}
              sub={stats.preparing > 0 ? `+ ${stats.preparing} being prepared` : 'Paid, waiting for you'}
              href="/admin/orders"
              highlight={stats.toPrepare > 0}
            />
            <StatCard
              label="Returns"
              value={String(stats.returnRequests)}
              sub="Waiting for a decision"
              href="/admin/orders"
              highlight={stats.returnRequests > 0}
            />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Low stock */}
            <section className="border border-line bg-surface p-5">
              <h2 className="flex items-center gap-2 text-sm font-medium">
                <AlertTriangle size={16} strokeWidth={1.5} /> Low stock
              </h2>
              {stats.lowStock.length === 0 ? (
                <p className="mt-4 text-sm text-muted">Everything is well stocked.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {stats.lowStock.map((v) => (
                    <li key={v._id}>
                      <Link href={`/admin/products/${v.product._id}`} className="flex items-center justify-between py-3 text-sm hover:underline">
                        <span>
                          {v.product.title}
                          <span className="text-muted">
                            {' '}· {[v.options.size, v.options.volume, v.options.colour].filter(Boolean).join(' · ') || 'One size'}
                          </span>
                        </span>
                        <span className={v.available <= 0 ? 'text-sale' : 'text-muted'}>
                          {v.available <= 0 ? 'Sold out' : `${v.available} left`}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Recent orders */}
            <section className="border border-line bg-surface p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">Recent orders</h2>
                <Link href="/admin/orders" className="flex items-center gap-1 text-xs text-muted hover:text-ink">
                  All orders <ArrowRight size={12} />
                </Link>
              </div>
              {stats.recentOrders.length === 0 ? (
                <p className="mt-4 text-sm text-muted">No orders yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {stats.recentOrders.map((o) => (
                    <li key={o._id}>
                      <Link href={`/admin/orders/${o._id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:bg-paper">
                        <div>
                          <p className="font-medium">{o.orderNumber}</p>
                          <p className="text-xs text-muted">
                            {o.shippingAddress.fullName} · {timeFmt.format(new Date(o.createdAt))}
                          </p>
                        </div>
                        <div className="text-right">
                          <p>{formatPrice(o.total)}</p>
                          <StatusBadge status={o.status} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}