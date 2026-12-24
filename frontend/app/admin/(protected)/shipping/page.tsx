'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { toPence, toPounds } from '@/lib/admin-products';
import {
  listZones,
  createZone,
  updateZone,
  createCountry,
  updateCountry,
  type AdminZone,
  type MethodInput,
  type SizeRegion,
} from '@/lib/admin-shipping';

const inputClass = 'w-full border border-line bg-paper px-2 py-1.5 text-sm outline-none focus:border-ink';
const labelClass = 'mb-1 block text-[11px] uppercase tracking-[0.1em] text-muted';

type Row = { code: string; name: string; price: string; freeOver: string; minDays: string; maxDays: string };

const toRow = (m: AdminZone['methods'][number]): Row => ({
  code: m.code,
  name: m.name,
  price: toPounds(m.price),
  freeOver: m.freeOver != null ? toPounds(m.freeOver) : '',
  minDays: String(m.minDays),
  maxDays: String(m.maxDays),
});

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);

// Turn the form rows into what the API expects, or return an error message
function rowsToMethods(rows: Row[]): MethodInput[] | string {
  const methods: MethodInput[] = [];
  for (const r of rows) {
    const label = r.name.trim() || 'A method';
    if (r.name.trim().length < 2) return 'Every delivery method needs a name.';
    const price = toPence(r.price);
    if (price === null) return `${label}: enter a valid price, e.g. 3.99`;
    const freeOver = r.freeOver.trim() ? toPence(r.freeOver) : null;
    if (r.freeOver.trim() && freeOver === null) return `${label}: enter a valid "free over" amount, or leave it empty`;
    const minDays = Number(r.minDays);
    const maxDays = Number(r.maxDays);
    if (!Number.isInteger(minDays) || !Number.isInteger(maxDays) || minDays < 0 || maxDays < 0) {
      return `${label}: days must be whole numbers`;
    }
    if (maxDays < minDays) return `${label}: max days can't be less than min days`;
    methods.push({ code: r.code || slugify(r.name), name: r.name.trim(), price, freeOver, minDays, maxDays });
  }
  if (new Set(methods.map((m) => m.code)).size !== methods.length) {
    return 'Two methods have the same name. Give each one a different name.';
  }
  return methods;
}

// ---------- One zone ----------

function ZoneCard({ zone, zones, onChanged, onError }: {
  zone: AdminZone;
  zones: AdminZone[];
  onChanged: () => void;
  onError: (msg: string) => void;
}) {
  const [rows, setRows] = useState<Row[]>(zone.methods.map(toRow));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busyCountry, setBusyCountry] = useState<string | null>(null);

  const setField = (i: number, field: keyof Row, value: string) => {
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [field]: value } : r)));
    setSaved(false);
  };

  const save = async () => {
    const methods = rowsToMethods(rows);
    if (typeof methods === 'string') return onError(`${zone.name}: ${methods}`);
    setSaving(true);
    try {
      await updateZone(zone._id, { methods });
      setSaved(true);
      onChanged();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const changeCountry = async (id: string, input: { zone?: string; enabled?: boolean }) => {
    setBusyCountry(id);
    try {
      await updateCountry(id, input);
      onChanged();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusyCountry(null);
    }
  };

  return (
    <section className="border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-display text-2xl">{zone.name}</h2>
        <span className="text-xs text-muted">
          {zone.countries.filter((c) => c.enabled).length} of {zone.countries.length} countries on
        </span>
      </div>

      {/* Delivery methods */}
      <div className="space-y-3 p-5">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-2 items-end gap-3 border-b border-line pb-3 sm:grid-cols-[2fr_1fr_1fr_0.7fr_0.7fr_auto]">
            <div className="col-span-2 sm:col-span-1">
              <label className={labelClass}>Method name</label>
              <input value={r.name} onChange={(e) => setField(i, 'name', e.target.value)} placeholder="e.g. Next day" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Price (£)</label>
              <input value={r.price} onChange={(e) => setField(i, 'price', e.target.value)} inputMode="decimal" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Free over (£)</label>
              <input value={r.freeOver} onChange={(e) => setField(i, 'freeOver', e.target.value)} inputMode="decimal" placeholder="—" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Min days</label>
              <input value={r.minDays} onChange={(e) => setField(i, 'minDays', e.target.value)} inputMode="numeric" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Max days</label>
              <input value={r.maxDays} onChange={(e) => setField(i, 'maxDays', e.target.value)} inputMode="numeric" className={inputClass} />
            </div>
            <button
              type="button"
              onClick={() => {
                setRows((rs) => rs.filter((_, j) => j !== i));
                setSaved(false);
              }}
              disabled={rows.length === 1}
              aria-label="Remove method"
              title={rows.length === 1 ? 'A zone needs at least one method' : 'Remove method'}
              className="flex h-9 w-9 items-center justify-center text-muted hover:text-sale disabled:opacity-30"
            >
              <Trash2 size={15} strokeWidth={1.5} />
            </button>
          </div>
        ))}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setRows((rs) => [...rs, { code: '', name: '', price: '', freeOver: '', minDays: '1', maxDays: '2' }]);
              setSaved(false);
            }}
            disabled={rows.length >= 5}
            className="flex items-center gap-1.5 text-sm text-muted hover:text-ink disabled:opacity-40"
          >
            <Plus size={14} /> Add method
          </button>
          <button type="button" onClick={save} disabled={saving} className="ml-auto bg-accent px-5 py-2 text-sm text-white disabled:opacity-50">
            {saving ? 'Saving…' : 'Save delivery prices'}
          </button>
          {saved && <span className="text-sm text-muted">Saved ✓</span>}
        </div>
      </div>

      {/* Countries */}
      <div className="border-t border-line p-5">
        <p className={labelClass}>Countries in this zone</p>
        {zone.countries.length === 0 && <p className="text-sm text-muted">No countries yet. Add one below.</p>}
        <ul className="mt-2 divide-y divide-line text-sm">
          {zone.countries.map((c) => (
            <li key={c._id} className={`flex flex-wrap items-center gap-3 py-2 ${c.enabled ? '' : 'text-muted'}`}>
              <label className="flex flex-1 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={c.enabled}
                  disabled={busyCountry === c._id}
                  onChange={(e) => changeCountry(c._id, { enabled: e.target.checked })}
                />
                {c.name} <span className="text-xs text-muted">({c.code} · {c.currency} · {c.sizeRegion} sizes)</span>
              </label>
              <select
                value={c.zone}
                disabled={busyCountry === c._id}
                onChange={(e) => changeCountry(c._id, { zone: e.target.value })}
                aria-label={`Move ${c.name} to another zone`}
                className="border border-line bg-paper px-2 py-1 text-xs outline-none focus:border-ink"
              >
                {zones.map((z) => (
                  <option key={z._id} value={z._id}>
                    {z._id === c.zone ? `In ${z.name}` : `Move to ${z.name}`}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- Add a country ----------

function AddCountryForm({ zones, onDone, onError }: { zones: AdminZone[]; onDone: () => void; onError: (m: string) => void }) {
  const [form, setForm] = useState({ code: '', name: '', currency: '', sizeRegion: 'UK' as SizeRegion, zone: zones[0]?._id ?? '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createCountry(form);
      setForm((f) => ({ ...f, code: '', name: '', currency: '' }));
      onDone();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 border border-line bg-surface p-5 sm:grid-cols-[0.6fr_1.5fr_0.7fr_0.7fr_1.2fr_auto] sm:items-end">
      <div>
        <label className={labelClass}>Code</label>
        <input required maxLength={2} placeholder="KE" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Country name</label>
        <input required placeholder="Kenya" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Currency</label>
        <input required maxLength={3} placeholder="KES" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Sizes</label>
        <select value={form.sizeRegion} onChange={(e) => setForm({ ...form, sizeRegion: e.target.value as SizeRegion })} className={inputClass}>
          <option value="UK">UK</option>
          <option value="EU">EU</option>
          <option value="US">US</option>
        </select>
      </div>
      <div>
        <label className={labelClass}>Zone</label>
        <select value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} className={inputClass}>
          {zones.map((z) => (
            <option key={z._id} value={z._id}>{z.name}</option>
          ))}
        </select>
      </div>
      <button type="submit" disabled={busy} className="bg-accent px-5 py-2 text-sm text-white disabled:opacity-50">
        {busy ? 'Adding…' : 'Add country'}
      </button>
    </form>
  );
}

// ---------- Add a zone ----------

function AddZoneForm({ onDone, onError }: { onDone: () => void; onError: (m: string) => void }) {
  const [form, setForm] = useState({ name: '', price: '', minDays: '5', maxDays: '10' });
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const methods = rowsToMethods([
      { code: 'standard', name: 'Standard delivery', price: form.price, freeOver: '', minDays: form.minDays, maxDays: form.maxDays },
    ]);
    if (typeof methods === 'string') return onError(methods);
    setBusy(true);
    try {
      await createZone({ name: form.name.trim(), methods });
      setForm({ name: '', price: '', minDays: '5', maxDays: '10' });
      onDone();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 border border-line bg-surface p-5 sm:grid-cols-[2fr_1fr_0.7fr_0.7fr_auto] sm:items-end">
      <div>
        <label className={labelClass}>Zone name</label>
        <input required minLength={2} placeholder="Rest of world" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Standard price (£)</label>
        <input required inputMode="decimal" placeholder="29.99" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Min days</label>
        <input required inputMode="numeric" value={form.minDays} onChange={(e) => setForm({ ...form, minDays: e.target.value })} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Max days</label>
        <input required inputMode="numeric" value={form.maxDays} onChange={(e) => setForm({ ...form, maxDays: e.target.value })} className={inputClass} />
      </div>
      <button type="submit" disabled={busy} className="bg-accent px-5 py-2 text-sm text-white disabled:opacity-50">
        {busy ? 'Adding…' : 'Add zone'}
      </button>
    </form>
  );
}

// ---------- Page ----------

export default function AdminShippingPage() {
  const [zones, setZones] = useState<AdminZone[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listZones()
      .then(setZones)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChanged = () => {
    setError(null);
    load();
  };

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-4xl">Shipping</h1>
      <p className="mt-1 text-sm text-muted">
        Prices are in pounds. Changes apply to new checkouts within a few minutes. Existing orders keep the price they
        paid.
      </p>

      {error && (
        <p role="alert" className="mt-4 flex items-start justify-between gap-4 border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </p>
      )}

      {zones === null && !error && <div className="mt-6 h-96 animate-pulse bg-line" />}

      {zones && (
        <>
          <div className="mt-6 space-y-6">
            {zones.map((z) => (
              <ZoneCard
                key={`${z._id}-${JSON.stringify(z.methods)}`}
                zone={z}
                zones={zones}
                onChanged={handleChanged}
                onError={setError}
              />
            ))}
          </div>

          <h2 className="mt-12 text-xs uppercase tracking-[0.15em] text-muted">Add a country</h2>
          <div className="mt-3">
            <AddCountryForm zones={zones} onDone={handleChanged} onError={setError} />
          </div>

          <h2 className="mt-10 text-xs uppercase tracking-[0.15em] text-muted">Add a zone</h2>
          <div className="mt-3">
            <AddZoneForm onDone={handleChanged} onError={setError} />
          </div>
        </>
      )}
    </div>
  );
}