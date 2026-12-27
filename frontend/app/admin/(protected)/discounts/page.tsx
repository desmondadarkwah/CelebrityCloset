'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, X } from 'lucide-react';
import { formatPrice } from '@/lib/format';
import { listDiscounts, updateDiscount, discountStatus, type AdminDiscount } from '@/lib/admin-discounts';
import { DiscountForm } from '@/components/admin/DiscountForm';

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const toneClass = { ok: 'text-accent', muted: 'text-muted', warn: 'text-gold' } as const;

function conditions(d: AdminDiscount): string {
  const parts: string[] = [];
  if (d.minSubtotal > 0) parts.push(`Min ${formatPrice(d.minSubtotal)}`);
  if (d.onePerCustomer) parts.push('Once per customer');
  if (d.excludeSaleItems) parts.push('Not on sale items');
  if (d.startsAt) parts.push(`From ${dateFmt.format(new Date(d.startsAt))}`);
  if (d.expiresAt) parts.push(`Until ${dateFmt.format(new Date(d.expiresAt))}`);
  return parts.join(' · ') || 'No conditions';
}

export default function AdminDiscountsPage() {
  const [discounts, setDiscounts] = useState<AdminDiscount[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const load = useCallback(() => {
    listDiscounts()
      .then(setDiscounts)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const done = () => {
    setCreating(false);
    setEditingId(null);
    setError(null);
    load();
  };

  const toggle = async (d: AdminDiscount) => {
    setTogglingId(d._id);
    try {
      await updateDiscount(d._id, { isActive: !d.isActive });
      load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Discounts</h1>
          <p className="mt-1 text-sm text-muted">Codes customers type at checkout. Switch a code off instead of deleting it, so past orders keep their history.</p>
        </div>
        {!creating && (
          <button type="button" onClick={() => { setCreating(true); setEditingId(null); }} className="flex items-center gap-2 bg-accent px-5 py-2 text-sm text-white">
            <Plus size={16} /> New code
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 flex items-start justify-between gap-4 border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </p>
      )}

      {creating && (
        <div className="mt-6">
          <DiscountForm onSaved={done} onCancel={() => setCreating(false)} onError={setError} />
        </div>
      )}

      {discounts === null && !error && <div className="mt-6 h-48 animate-pulse bg-line" />}

      {discounts && discounts.length === 0 && !creating && (
        <p className="mt-10 text-center text-sm text-muted">No codes yet. Create your first one.</p>
      )}

      {discounts && discounts.length > 0 && (
        <ul className="mt-6 space-y-3">
          {discounts.map((d) => {
            const status = discountStatus(d);
            if (editingId === d._id) {
              return (
                <li key={d._id}>
                  <DiscountForm initial={d} onSaved={done} onCancel={() => setEditingId(null)} onError={setError} />
                </li>
              );
            }
            return (
              <li key={d._id} className={`flex flex-wrap items-center gap-4 border border-line bg-surface p-4 ${d.isActive ? '' : 'opacity-70'}`}>
                <div className="min-w-40">
                  <p className="font-mono text-sm font-medium tracking-wide">{d.code}</p>
                  {d.description && <p className="text-xs text-muted">{d.description}</p>}
                </div>

                <p className="w-28 text-sm">{d.type === 'percent' ? `${d.value}% off` : `${formatPrice(d.value)} off`}</p>

                <p className="min-w-48 flex-1 text-xs text-muted">{conditions(d)}</p>

                <p className="w-20 text-sm" title="Paid or awaiting payment">
                  {d.timesUsed}
                  {d.maxUses ? ` / ${d.maxUses}` : ''} <span className="text-xs text-muted">used</span>
                </p>

                <p className={`w-20 text-xs font-medium ${toneClass[status.tone]}`}>{status.label}</p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggle(d)}
                    disabled={togglingId === d._id}
                    className="border border-line px-3 py-1.5 text-xs hover:border-ink disabled:opacity-50"
                  >
                    {d.isActive ? 'Switch off' : 'Switch on'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingId(d._id); setCreating(false); }}
                    aria-label={`Edit ${d.code}`}
                    className="flex h-8 w-8 items-center justify-center text-muted hover:text-ink"
                  >
                    <Pencil size={15} strokeWidth={1.5} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}