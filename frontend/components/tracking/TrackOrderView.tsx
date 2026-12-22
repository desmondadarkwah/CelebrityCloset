'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { trackOrder } from '@/lib/tracking';
import type { TrackingInfo } from '@/types/tracking';
import { TrackingDetails } from './TrackingDetails';

const inputClass =
  'w-full border border-line bg-surface px-4 py-3 text-sm outline-none transition-colors focus:border-ink';

type Props = { initialOrder?: string; initialEmail?: string };

export function TrackOrderView({ initialOrder = '', initialEmail = '' }: Props) {
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [email, setEmail] = useState(initialEmail);
  const [lookedUpEmail, setLookedUpEmail] = useState('');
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

  return (
    <div className="mx-auto max-w-3xl">
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 border border-line bg-surface p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <div>
          <label htmlFor="order" className="mb-1.5 block text-xs text-muted">Order number</label>
          <input id="order" required placeholder="CC-000123" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="track-email" className="mb-1.5 block text-xs text-muted">Email used at checkout</label>
          <input id="track-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <button type="submit" disabled={loading} className="bg-accent px-6 py-3 text-sm text-white transition-opacity disabled:opacity-50">
          {loading ? 'Finding…' : 'Track'}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-6 border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
        </p>
      )}

      {info && (
        <div className="mt-10">
          <TrackingDetails info={info} email={lookedUpEmail} onRefresh={() => lookup(info.orderNumber, lookedUpEmail)} />
        </div>
      )}
    </div>
  );
}