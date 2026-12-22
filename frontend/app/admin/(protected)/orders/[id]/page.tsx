'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { getOrder } from '@/lib/admin-orders';
import { formatPrice } from '@/lib/format';
import { StatusBadge, STATUS_LABELS } from '@/components/admin/StatusBadge';
import { OrderActions } from '@/components/admin/OrderActions';
import type { AdminOrderDetail } from '@/types/admin';

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      aria-label="Copy address"
      className="text-muted hover:text-ink"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getOrder(id).then(setOrder).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="text-sm text-sale">{error}</p>;
  if (!order) return <p className="text-sm text-muted">Loading order…</p>;

  const a = order.shippingAddress;
  const addressText = [a.fullName, a.line1, a.line2, a.city, a.postcode, a.country].filter(Boolean).join('\n');

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} /> All orders
      </Link>

      {/* Header */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl">{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-muted">Placed {dateFmt.format(new Date(order.createdAt))}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Left column */}
        <div className="space-y-6">
          <OrderActions order={order} onUpdated={setOrder} />

          {/* Items */}
          <div className="border border-line bg-surface p-5">
            <p className="text-xs uppercase tracking-[0.15em] text-muted">Items</p>
            <ul className="mt-3 divide-y divide-line">
              {order.items.map((item, i) => (
                <li key={i} className="flex gap-4 py-3">
                  <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden bg-paper">
                    {item.image && <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />}
                  </div>
                  <div className="flex flex-1 justify-between gap-3 text-sm">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-muted">{item.brand}</p>
                      <p>{item.title}</p>
                      <p className="text-xs text-muted">
                        {item.optionLabel} · {item.quantity} × {formatPrice(item.unitPrice)}
                      </p>
                    </div>
                    <p>{formatPrice(item.lineTotal)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-1.5 border-t border-line pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery ({order.shippingMethod.name})</dt>
                <dd>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</dd>
              </div>
              <div className="flex justify-between font-medium">
                <dt>Total paid</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </div>

          {/* History */}
          <div className="border border-line bg-surface p-5">
            <p className="text-xs uppercase tracking-[0.15em] text-muted">History</p>
            <ol className="mt-3 space-y-3">
              {[...order.statusHistory].reverse().map((h, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ink" />
                  <div>
                    <p className="font-medium">{STATUS_LABELS[h.status]}</p>
                    <p className="text-xs text-muted">{dateFmt.format(new Date(h.at))}</p>
                    {h.note && <p className="mt-0.5 text-muted">{h.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="border border-line bg-surface p-5 text-sm">
            <p className="text-xs uppercase tracking-[0.15em] text-muted">Customer</p>
            <p className="mt-2">{a.fullName}</p>
            <a href={`mailto:${order.email}`} className="block text-muted hover:text-ink">{order.email}</a>
            <a href={`tel:${a.phone}`} className="block text-muted hover:text-ink">{a.phone}</a>
          </div>

          <div className="border border-line bg-surface p-5 text-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.15em] text-muted">Ship to</p>
              <CopyButton text={addressText} />
            </div>
            <p className="mt-2 whitespace-pre-line">{addressText}</p>
          </div>

          <div className="border border-line bg-surface p-5 text-sm">
            <p className="text-xs uppercase tracking-[0.15em] text-muted">Delivery</p>
            <p className="mt-2">{order.shippingMethod.name}</p>
            <p className="text-muted">
              {order.shippingMethod.minDays}–{order.shippingMethod.maxDays} working days
            </p>
            {order.trackingNumber && (
              <p className="mt-3">
                {order.carrier}: <span className="font-medium">{order.trackingNumber}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}