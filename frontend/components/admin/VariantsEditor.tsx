'use client';

import { useState } from 'react';
import { Plus, Minus, Eye, EyeOff } from 'lucide-react';
import {
  addVariant,
  updateVariant,
  adjustStock,
  getAdminProduct,
  toPence,
  toPounds,
} from '@/lib/admin-products';
import type { AdminProductDetail, AdminVariant } from '@/types/admin';

const input = 'w-full border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-ink';

function variantName(v: AdminVariant, sizeSystem: string) {
  const converts = sizeSystem === 'shoe' || sizeSystem === 'clothing-numeric';
  const size = v.options.size ? (converts ? `UK ${v.options.size}` : v.options.size) : undefined;
  return [size, v.options.volume, v.options.colour].filter(Boolean).join(' · ') || 'One size';
}

// ---------- One size row ----------

function VariantRow({
  variant,
  product,
  onChanged,
}: {
  variant: AdminVariant;
  product: AdminProductDetail;
  onChanged: (p: AdminProductDetail) => void;
}) {
  const [price, setPrice] = useState(toPounds(variant.price));
  const [was, setWas] = useState(toPounds(variant.compareAtPrice));
  const [qty, setQty] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const available = variant.stock - variant.reserved;
  const low = available > 0 && available <= variant.lowStockThreshold;
  const priceChanged = price !== toPounds(variant.price) || was !== toPounds(variant.compareAtPrice);

  const run = async (action: () => Promise<AdminProductDetail>) => {
    setBusy(true);
    setError(null);
    try {
      onChanged(await action());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const savePrices = () => {
    const p = toPence(price);
    const w = was.trim() ? toPence(was) : null;
    if (p === null || p === 0) return setError('Enter a valid price.');
    if (was.trim() && (w === null || w <= p)) return setError('"Was" must be higher than the price.');
    run(() => updateVariant(product._id, variant._id, { price: p, compareAtPrice: w }));
  };

  const changeStock = (direction: 1 | -1) => {
    const n = Number(qty);
    if (!Number.isInteger(n) || n <= 0) return setError('Enter a whole number to add or remove.');
    const reason = direction === 1 ? 'restock' : 'correction';
    run(async () => {
      await adjustStock(variant._id, n * direction, reason, direction === 1 ? 'Restocked from admin' : 'Removed from admin');
      setQty('');
      return getAdminProduct(product._id);
    });
  };

  return (
    <div className={`space-y-3 border-b border-line py-4 last:border-0 ${variant.isActive ? '' : 'opacity-50'}`}>
      {/* Name + stock */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">
          {variantName(variant, product.category.sizeSystem)}
          {!variant.isActive && <span className="ml-2 text-xs font-normal text-muted">(hidden)</span>}
        </p>
        <p className={`text-sm ${available === 0 ? 'text-sale' : low ? 'text-sale' : 'text-muted'}`}>
          {available === 0 ? 'Sold out' : `${available} available`}
          {variant.reserved > 0 && <span className="text-muted"> · {variant.reserved} in checkouts</span>}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Prices */}
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label className="mb-1 block text-xs text-muted">Price (£)</label>
            <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={input} />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-xs text-muted">Was (£)</label>
            <input inputMode="decimal" value={was} onChange={(e) => setWas(e.target.value)} placeholder="No sale" className={input} />
          </div>
          {priceChanged && (
            <button type="button" onClick={savePrices} disabled={busy} className="bg-ink px-3 py-2 text-sm text-paper disabled:opacity-50">
              Save
            </button>
          )}
        </div>

        {/* Stock */}
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label className="mb-1 block text-xs text-muted">Stock (on hand: {variant.stock})</label>
            <input inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Qty" className={input} />
          </div>
          <button type="button" onClick={() => changeStock(1)} disabled={busy || !qty} className="flex items-center gap-1 border border-ink px-3 py-2 text-sm disabled:opacity-40">
            <Plus size={14} /> Add
          </button>
          <button type="button" onClick={() => changeStock(-1)} disabled={busy || !qty} className="flex items-center gap-1 border border-line px-3 py-2 text-sm text-muted disabled:opacity-40">
            <Minus size={14} /> Remove
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => run(() => updateVariant(product._id, variant._id, { isActive: !variant.isActive }))}
          disabled={busy}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-ink"
        >
          {variant.isActive ? <EyeOff size={13} /> : <Eye size={13} />}
          {variant.isActive ? 'Hide this size' : 'Show this size'}
        </button>
        {error && <p className="text-xs text-sale">{error}</p>}
      </div>
    </div>
  );
}

// ---------- Add a new size ----------

function AddSizeRow({ product, onChanged }: { product: AdminProductDetail; onChanged: (p: AdminProductDetail) => void }) {
  const system = product.category.sizeSystem;
  const isOneSize = system === 'one-size' || system === 'dimensions';
  const field = system === 'volume' ? 'volume' : 'size';
  const colour = product.variants[0]?.options.colour; // keep the same colour as existing sizes

  const [open, setOpen] = useState(false);
  const [option, setOption] = useState('');
  const [price, setPrice] = useState(toPounds(product.variants[0]?.price));
  const [stock, setStock] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isOneSize) return null; // one-size products only have one option

  const submit = async () => {
    const p = toPence(price);
    const s = Number(stock);
    if (!option.trim()) return setError('Enter the size.');
    if (p === null || p === 0) return setError('Enter a valid price.');
    if (!Number.isInteger(s) || s < 0) return setError('Stock must be a whole number.');

    setBusy(true);
    setError(null);
    try {
      const options: Record<string, string> = { [field]: option.trim() };
      if (colour) options.colour = colour;
      onChanged(await addVariant(product._id, { options, price: p, stock: s }));
      setOption('');
      setOpen(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-4 flex items-center gap-1.5 text-sm underline underline-offset-4">
        <Plus size={14} /> Add a new {field}
      </button>
    );
  }

  return (
    <div className="mt-4 space-y-3 border-t border-line pt-4">
      <div className="grid grid-cols-3 gap-2">
        <input autoFocus value={option} onChange={(e) => setOption(e.target.value)} placeholder={field === 'volume' ? '100ml' : 'Size'} className={input} />
        <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price £" className={input} />
        <input inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stock" className={input} />
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={submit} disabled={busy} className="bg-accent px-4 py-2 text-sm text-white disabled:opacity-50">
          {busy ? 'Adding…' : 'Add size'}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-muted underline">Cancel</button>
        {error && <p className="text-xs text-sale">{error}</p>}
      </div>
    </div>
  );
}

// ---------- The whole section ----------

export function VariantsEditor({
  product,
  onChanged,
}: {
  product: AdminProductDetail;
  onChanged: (p: AdminProductDetail) => void;
}) {
  return (
    <section className="border border-line bg-surface p-5">
      <h2 className="text-sm font-medium">Sizes, prices and stock</h2>
      <p className="mt-1 text-xs text-muted">
        Every stock change is recorded. A "Was" price shows the size as on sale.
      </p>
      <div className="mt-2">
        {product.variants.map((v) => (
          // key includes the numbers, so the inputs refresh after a save
          <VariantRow key={`${v._id}-${v.price}-${v.compareAtPrice}-${v.stock}`} variant={v} product={product} onChanged={onChanged} />
        ))}
      </div>
      <AddSizeRow product={product} onChanged={onChanged} />
    </section>
  );
}