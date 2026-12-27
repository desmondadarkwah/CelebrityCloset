'use client';

import { useState, type FormEvent } from 'react';
import { toPence, toPounds } from '@/lib/admin-products';
import { createDiscount, updateDiscount, type AdminDiscount, type DiscountType } from '@/lib/admin-discounts';

const inputClass = 'w-full border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-ink disabled:opacity-60';
const labelClass = 'mb-1 block text-[11px] uppercase tracking-[0.1em] text-muted';

// "2026-12-31T23:59:59.000Z" → "2026-12-31" for <input type="date">
const toDateInput = (iso?: string) => (iso ? iso.slice(0, 10) : '');

type Props = {
  initial?: AdminDiscount; // editing if given
  onSaved: () => void;
  onCancel: () => void;
  onError: (msg: string) => void;
};

export function DiscountForm({ initial, onSaved, onCancel, onError }: Props) {
  const editing = !!initial;
  const [form, setForm] = useState({
    code: initial?.code ?? '',
    description: initial?.description ?? '',
    type: (initial?.type ?? 'percent') as DiscountType,
    value: initial ? (initial.type === 'percent' ? String(initial.value) : toPounds(initial.value)) : '',
    minSpend: initial?.minSubtotal ? toPounds(initial.minSubtotal) : '',
    startsAt: toDateInput(initial?.startsAt),
    expiresAt: toDateInput(initial?.expiresAt),
    maxUses: initial?.maxUses ? String(initial.maxUses) : '',
    onePerCustomer: initial?.onePerCustomer ?? false,
    excludeSaleItems: initial?.excludeSaleItems ?? false,
    isActive: initial?.isActive ?? true,
  });
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Turn the form into what the API expects
    let value: number | null;
    if (form.type === 'percent') {
      value = Number(form.value);
      if (!Number.isInteger(value) || value < 1 || value > 90) return onError('Percentage must be a whole number from 1 to 90.');
    } else {
      value = toPence(form.value);
      if (!value) return onError('Enter the amount off, e.g. 5 for £5.');
    }

    const minSubtotal = form.minSpend.trim() ? toPence(form.minSpend) : 0;
    if (minSubtotal === null) return onError('Enter a valid minimum spend, or leave it empty.');

    const maxUses = form.maxUses.trim() ? Number(form.maxUses) : null;
    if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1)) return onError('Usage limit must be a whole number, or empty for unlimited.');

    // Starts at the beginning of its day, ends at the very end of its day (UK time is close enough to UTC here)
    const startsAt = form.startsAt ? new Date(`${form.startsAt}T00:00:00Z`).toISOString() : null;
    const expiresAt = form.expiresAt ? new Date(`${form.expiresAt}T23:59:59Z`).toISOString() : null;
    if (startsAt && expiresAt && expiresAt <= startsAt) return onError('The end date must be after the start date.');

    const payload = {
      description: form.description.trim() || undefined,
      type: form.type,
      value,
      minSubtotal,
      startsAt,
      expiresAt,
      maxUses,
      onePerCustomer: form.onePerCustomer,
      excludeSaleItems: form.excludeSaleItems,
      isActive: form.isActive,
    };

    setBusy(true);
    try {
      if (editing) {
        await updateDiscount(initial._id, payload);
      } else {
        await createDiscount({ ...payload, code: form.code.trim().toUpperCase() });
      }
      onSaved();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 border border-line bg-surface p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="d-code">Code</label>
          <input
            id="d-code"
            required
            disabled={editing}
            value={form.code}
            onChange={(e) => set('code', e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))}
            placeholder="WELCOME10"
            maxLength={30}
            className={`${inputClass} uppercase`}
          />
          {editing && <p className="mt-1 text-xs text-muted">Codes can't be renamed. Create a new one instead.</p>}
        </div>
        <div>
          <label className={labelClass} htmlFor="d-desc">Note for you (optional)</label>
          <input id="d-desc" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="e.g. Instagram launch" maxLength={200} className={inputClass} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass} htmlFor="d-type">Type</label>
          <select id="d-type" value={form.type} onChange={(e) => set('type', e.target.value as DiscountType)} className={inputClass}>
            <option value="percent">Percentage off</option>
            <option value="fixed">Fixed amount off (£)</option>
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="d-value">{form.type === 'percent' ? 'Percent off (1–90)' : 'Amount off (£)'}</label>
          <input id="d-value" required inputMode="decimal" value={form.value} onChange={(e) => set('value', e.target.value)} placeholder={form.type === 'percent' ? '10' : '5.00'} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="d-min">Minimum spend (£)</label>
          <input id="d-min" inputMode="decimal" value={form.minSpend} onChange={(e) => set('minSpend', e.target.value)} placeholder="None" className={inputClass} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass} htmlFor="d-start">Starts (optional)</label>
          <input id="d-start" type="date" value={form.startsAt} onChange={(e) => set('startsAt', e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="d-end">Ends (optional)</label>
          <input id="d-end" type="date" value={form.expiresAt} onChange={(e) => set('expiresAt', e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="d-max">Total uses (optional)</label>
          <input id="d-max" inputMode="numeric" value={form.maxUses} onChange={(e) => set('maxUses', e.target.value)} placeholder="Unlimited" className={inputClass} />
        </div>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.onePerCustomer} onChange={(e) => set('onePerCustomer', e.target.checked)} />
          Once per customer (by email)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.excludeSaleItems} onChange={(e) => set('excludeSaleItems', e.target.checked)} />
          Don't apply to sale items
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.isActive} onChange={(e) => set('isActive', e.target.checked)} />
          Switched on
        </label>
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={busy} className="bg-accent px-5 py-2 text-sm text-white disabled:opacity-50">
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Create code'}
        </button>
        <button type="button" onClick={onCancel} className="px-3 py-2 text-sm text-muted hover:text-ink">
          Cancel
        </button>
      </div>

      <p className="text-xs text-muted">Codes take money off items only, never delivery. Free delivery is judged on the total after the discount.</p>
    </form>
  );
}