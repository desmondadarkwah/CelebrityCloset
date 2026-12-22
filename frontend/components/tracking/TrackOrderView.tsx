'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { Check, ExternalLink, Package, AlertCircle } from 'lucide-react';
import { trackOrder } from '@/lib/tracking';
import { formatPrice } from '@/lib/format';
import type { TrackingInfo } from '@/types/tracking';
import { ReturnRequestForm } from './ReturnRequestForm';

const inputClass =
  'w-full border border-line bg-surface px-4 py-3 text-sm outline-none transition-colors focus:border-ink';

const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});
const formatDate = (iso: string | null) => (iso ? dateTime.format(new Date(iso)) : '');

type Props = { initialOrder?: string; initialEmail?: string };

export function TrackOrderView({ initialOrder = '', initialEmail = '' }: Props) {
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [email, setEmail] = useState(initialEmail);
  const [lookedUpEmail, setLookedUpEmail] = useState(''); // the email that matched, used for returns
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<TrackingInfo | null>(null);

  const lookup = useCallback(async (order: string, mail: string) => {
    setLoading(true);
    setError(null);
    try {
      setInfo(await trackOrder(order, mail));
      setLookedUpEmail(mail.trim());
    } catch (err) {
      setInfo(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Arriving from an email link: both details are already filled in, so look it up straight away
  useEffect(() => {
    if (initialOrder && initialEmail) lookup(initialOrder, initialEmail);
  }, [initialOrder, initialEmail, lookup]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    lookup(orderNumber, email);
  };

  const exceptionText = (i: TrackingInfo) => {
    switch (i.status) {
      case 'refunded':
        return `We've refunded ${formatPrice(i.total)} to your original payment method. It can take 5–10 working days to appear.`;
      case 'cancelled':
        return 'This order has been cancelled.';
      case 'return_requested':
        return "We've received your return request. We'll email you the return address and instructions within 1 working day.";
      case 'returned':
        return "We've received your return and are processing your refund.";
      default:
        return '';
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* Lookup form */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 border border-line bg-surface p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <div>
          <label htmlFor="order" className="mb-1.5 block text-xs text-muted">Order number</label>
          <input
            id="order"
            required
            placeholder="CC-000123"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="track-email" className="mb-1.5 block text-xs text-muted">Email used at checkout</label>
          <input
            id="track-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-accent px-6 py-3 text-sm text-white transition-opacity disabled:opacity-50"
        >
          {loading ? 'Finding…' : 'Track'}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-6 border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
        </p>
      )}

      {info && (
        <div className="mt-10 space-y-6">
          {/* Headline */}
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-muted">Order {info.orderNumber}</p>
            <h2 className="mt-2 font-display text-4xl">{info.statusLabel}</h2>
            {info.placedAt && <p className="mt-1 text-sm text-muted">Placed {formatDate(info.placedAt)}</p>}
          </div>

          {/* Progress timeline, or a notice if the order left the normal path */}
          {info.isException ? (
            <div className="flex gap-3 border border-line bg-surface p-5 text-sm">
              <AlertCircle size={20} strokeWidth={1.5} className="shrink-0" />
              <div>
                <p className="font-medium">{info.statusLabel}</p>
                <p className="mt-1 text-muted">{exceptionText(info)}</p>
              </div>
            </div>
          ) : (
            <ol className="border border-line bg-surface p-6">
              {info.steps.map((step, i) => {
                const last = i === info.steps.length - 1;
                return (
                  <li key={step.status} className="relative flex gap-4 pb-8 last:pb-0">
                    {!last && (
                      <span
                        aria-hidden
                        className={`absolute left-[11px] top-6 h-full w-px ${
                          step.done && info.steps[i + 1].done ? 'bg-ink' : 'bg-line'
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        step.done ? 'border-ink bg-ink text-paper' : 'border-line bg-surface'
                      } ${step.current ? 'ring-4 ring-ink/10' : ''}`}
                    >
                      {step.done && <Check size={12} strokeWidth={2.5} />}
                    </span>
                    <div className="-mt-0.5">
                      <p className={`text-sm ${step.done ? 'font-medium' : 'text-muted'}`}>{step.label}</p>
                      {step.at && <p className="text-xs text-muted">{formatDate(step.at)}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Returns: only shown when allowed */}
          {info.canRequestReturn && (
            <ReturnRequestForm
              orderNumber={info.orderNumber}
              email={lookedUpEmail}
              deadline={info.returnDeadline}
              onSubmitted={() => lookup(info.orderNumber, lookedUpEmail)}
            />
          )}

          {/* Carrier tracking */}
          {info.trackingNumber && (
            <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-surface p-5 text-sm">
              <div className="flex items-center gap-3">
                <Package size={20} strokeWidth={1.5} />
                <div>
                  <p className="font-medium">{info.carrier}</p>
                  <p className="text-muted">Tracking number: {info.trackingNumber}</p>
                </div>
              </div>
              {info.carrierUrl && (
                <a
                  href={info.carrierUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 border border-ink px-4 py-2 transition-colors hover:bg-ink hover:text-paper"
                >
                  Track with {info.carrier} <ExternalLink size={14} />
                </a>
              )}
            </div>
          )}

          {/* Delivery + items */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="border border-line bg-surface p-5 text-sm">
              <p className="text-xs uppercase tracking-[0.15em] text-muted">Delivery</p>
              <p className="mt-2">{info.shippingMethod.name}</p>
              <p className="text-muted">
                {info.shippingMethod.minDays === info.shippingMethod.maxDays
                  ? `${info.shippingMethod.minDays} working day`
                  : `${info.shippingMethod.minDays}–${info.shippingMethod.maxDays} working days`}{' '}
                · to {info.destination.city}, {info.destination.country}
              </p>
            </div>

            <div className="border border-line bg-surface p-5 text-sm">
              <p className="text-xs uppercase tracking-[0.15em] text-muted">Items</p>
              <ul className="mt-2 space-y-3">
                {info.items.map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden bg-paper">
                      {item.image && <Image src={item.image} alt="" fill sizes="40px" className="object-cover" />}
                    </div>
                    <div>
                      <p>{item.title}</p>
                      <p className="text-xs text-muted">
                        {item.optionLabel} · Qty {item.quantity}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}