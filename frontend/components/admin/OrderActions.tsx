'use client';

import { useState, type FormEvent } from 'react';
import {
  updateOrderStatus,
  cancelOrder,
  refundOrder,
  receiveReturn,
} from '@/lib/admin-orders';
import type { AdminOrderDetail } from '@/types/admin';

const CARRIERS = ['Royal Mail', 'DPD', 'DHL', 'Evri', 'Other'];

const primary = 'bg-accent px-5 py-2.5 text-sm text-white transition-opacity disabled:opacity-50';
const secondary = 'border border-ink px-5 py-2.5 text-sm transition-colors hover:bg-ink hover:text-paper disabled:opacity-50';
const danger = 'border border-sale px-5 py-2.5 text-sm text-sale transition-colors hover:bg-sale hover:text-white disabled:opacity-50';
const input = 'w-full border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-ink';

type Props = {
  order: AdminOrderDetail;
  onUpdated: (order: AdminOrderDetail) => void;
};

type Panel = null | 'ship' | 'cancel' | 'receive' | 'reject';

export function OrderActions({ order, onUpdated }: Props) {
  const [panel, setPanel] = useState<Panel>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ship form
  const [carrier, setCarrier] = useState('Royal Mail');
  const [customCarrier, setCustomCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  // Cancel / reject form
  const [reason, setReason] = useState('');
  // Receive return form
  const [restock, setRestock] = useState(true);

  // Runs any action, shows errors, and passes the updated order back up
  const run = async (action: () => Promise<AdminOrderDetail>) => {
    setBusy(true);
    setError(null);
    try {
      const updated = await action();
      onUpdated(updated);
      setPanel(null);
      setReason('');
      setTrackingNumber('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const ship = (e: FormEvent) => {
    e.preventDefault();
    const finalCarrier = carrier === 'Other' ? customCarrier.trim() : carrier;
    run(() =>
      updateOrderStatus(order._id, { status: 'shipped', carrier: finalCarrier, trackingNumber: trackingNumber.trim() })
    );
  };

  const wasPaid = order.statusHistory.some((h) => h.status === 'paid');
  const { status } = order;

  return (
    <div className="border border-line bg-surface p-5">
      <p className="text-xs uppercase tracking-[0.15em] text-muted">Actions</p>

      {/* ---------- Main buttons for the current status ---------- */}
      {panel === null && (
        <div className="mt-4 flex flex-wrap gap-3">
          {status === 'paid' && (
            <button className={primary} disabled={busy} onClick={() => run(() => updateOrderStatus(order._id, { status: 'processing' }))}>
              Start preparing
            </button>
          )}

          {status === 'processing' && (
            <button className={primary} disabled={busy} onClick={() => setPanel('ship')}>
              Mark as shipped
            </button>
          )}

          {status === 'shipped' && (
            <>
              <button className={secondary} disabled={busy} onClick={() => run(() => updateOrderStatus(order._id, { status: 'out_for_delivery' }))}>
                Out for delivery
              </button>
              <button className={primary} disabled={busy} onClick={() => run(() => updateOrderStatus(order._id, { status: 'delivered' }))}>
                Mark delivered
              </button>
            </>
          )}

          {status === 'out_for_delivery' && (
            <button className={primary} disabled={busy} onClick={() => run(() => updateOrderStatus(order._id, { status: 'delivered' }))}>
              Mark delivered
            </button>
          )}

          {status === 'return_requested' && (
            <>
              <button className={primary} disabled={busy} onClick={() => setPanel('receive')}>
                Receive return
              </button>
              <button className={secondary} disabled={busy} onClick={() => setPanel('reject')}>
                Reject return
              </button>
            </>
          )}

          {(status === 'paid' || status === 'processing') && (
            <button className={danger} disabled={busy} onClick={() => setPanel('cancel')}>
              Cancel & refund
            </button>
          )}

          {(status === 'cancelled' || status === 'returned') && wasPaid && (
            <button className={danger} disabled={busy} onClick={() => run(() => refundOrder(order._id))}>
              Retry refund
            </button>
          )}

          {['delivered', 'refunded', 'pending_payment'].includes(status) ||
          (status === 'cancelled' && !wasPaid) ? (
            <p className="text-sm text-muted">No actions needed for this order.</p>
          ) : null}
        </div>
      )}

      {/* ---------- Ship: carrier + tracking number ---------- */}
      {panel === 'ship' && (
        <form onSubmit={ship} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="carrier" className="mb-1.5 block text-xs text-muted">Carrier</label>
              <select id="carrier" value={carrier} onChange={(e) => setCarrier(e.target.value)} className={input}>
                {CARRIERS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            {carrier === 'Other' && (
              <div>
                <label htmlFor="custom-carrier" className="mb-1.5 block text-xs text-muted">Carrier name</label>
                <input id="custom-carrier" required value={customCarrier} onChange={(e) => setCustomCarrier(e.target.value)} className={input} />
              </div>
            )}
            <div className="sm:col-span-2">
              <label htmlFor="tracking" className="mb-1.5 block text-xs text-muted">Tracking number</label>
              <input
                id="tracking"
                required
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="e.g. AB123456789GB"
                className={input}
              />
            </div>
          </div>
          <p className="text-xs text-muted">The customer will be emailed the tracking details.</p>
          <div className="flex gap-3">
            <button type="submit" className={primary} disabled={busy}>
              {busy ? 'Saving…' : 'Confirm shipped'}
            </button>
            <button type="button" className="text-sm text-muted underline" onClick={() => setPanel(null)}>Back</button>
          </div>
        </form>
      )}

      {/* ---------- Cancel: reason, then confirm ---------- */}
      {panel === 'cancel' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => cancelOrder(order._id, reason.trim()));
          }}
          className="mt-4 space-y-4"
        >
          <div>
            <label htmlFor="reason" className="mb-1.5 block text-xs text-muted">Reason for cancelling (for your records)</label>
            <input id="reason" required minLength={3} value={reason} onChange={(e) => setReason(e.target.value)} className={input} />
          </div>
          <p className="border border-sale/30 bg-sale/5 px-3 py-2 text-xs text-sale">
            This puts the items back in stock and refunds the customer in full. It can't be undone.
          </p>
          <div className="flex gap-3">
            <button type="submit" className={danger} disabled={busy}>
              {busy ? 'Cancelling…' : 'Yes, cancel and refund'}
            </button>
            <button type="button" className="text-sm text-muted underline" onClick={() => setPanel(null)}>Back</button>
          </div>
        </form>
      )}

      {/* ---------- Receive return: restock? ---------- */}
      {panel === 'receive' && (
        <div className="mt-4 space-y-4">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} className="mt-1" />
            <span>
              Put the items back on sale
              <span className="block text-xs text-muted">Untick if they came back worn or damaged.</span>
            </span>
          </label>
          <p className="border border-sale/30 bg-sale/5 px-3 py-2 text-xs text-sale">
            The customer will be refunded in full. This can't be undone.
          </p>
          <div className="flex gap-3">
            <button className={primary} disabled={busy} onClick={() => run(() => receiveReturn(order._id, restock))}>
              {busy ? 'Processing…' : 'Confirm return received'}
            </button>
            <button type="button" className="text-sm text-muted underline" onClick={() => setPanel(null)}>Back</button>
          </div>
        </div>
      )}

      {/* ---------- Reject return ---------- */}
      {panel === 'reject' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => updateOrderStatus(order._id, { status: 'delivered', note: `Return rejected: ${reason.trim()}` }));
          }}
          className="mt-4 space-y-4"
        >
          <div>
            <label htmlFor="reject-reason" className="mb-1.5 block text-xs text-muted">Why is the return being rejected?</label>
            <input id="reject-reason" required minLength={3} value={reason} onChange={(e) => setReason(e.target.value)} className={input} />
          </div>
          <p className="text-xs text-muted">Contact the customer to explain. UK customers usually have a legal right to return within 14 days.</p>
          <div className="flex gap-3">
            <button type="submit" className={danger} disabled={busy}>Reject return</button>
            <button type="button" className="text-sm text-muted underline" onClick={() => setPanel(null)}>Back</button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 border border-sale/30 bg-sale/5 px-3 py-2 text-sm text-sale">
          {error}
        </p>
      )}
    </div>
  );
}