'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pencil, Trash2, Eye, EyeOff, Check, X } from 'lucide-react';
import {
  listAdminBrands,
  createBrand,
  updateBrand,
  deleteBrand,
  type AdminBrand,
} from '@/lib/admin-products';

const inputClass = 'border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-ink';
const iconBtn = 'flex h-8 w-8 items-center justify-center text-muted hover:text-ink disabled:opacity-30';

function BrandRow({ brand, onChanged, onError }: {
  brand: AdminBrand;
  onChanged: () => void;
  onError: (msg: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(brand.name);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      onChanged();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === brand.name) return setEditing(false);
    run(async () => {
      await updateBrand(brand._id, { name: trimmed });
      setEditing(false);
    });
  };

  const remove = () => {
    if (!window.confirm(`Delete "${brand.name}"? This can't be undone.`)) return;
    run(() => deleteBrand(brand._id));
  };

  return (
    <tr className={`border-b border-line last:border-0 ${brand.isActive ? '' : 'text-muted'}`}>
      <td className="px-4 py-3">
        {editing ? (
          <div className="flex items-center gap-1">
            <input
              autoFocus
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') save();
                if (e.key === 'Escape') {
                  setName(brand.name);
                  setEditing(false);
                }
              }}
              className={`${inputClass} w-48`}
            />
            <button type="button" onClick={save} disabled={busy} aria-label="Save name" className={iconBtn}>
              <Check size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setName(brand.name);
                setEditing(false);
              }}
              aria-label="Cancel"
              className={iconBtn}
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <span className="font-medium">{brand.name}</span>
        )}
      </td>
      <td className="px-4 py-3 text-muted">{brand.slug}</td>
      <td className="px-4 py-3">{brand.productCount}</td>
      <td className="px-4 py-3">
        <span className={`text-xs ${brand.isActive ? '' : 'text-muted'}`}>{brand.isActive ? 'Active' : 'Hidden'}</span>
      </td>
      <td className="px-4 py-3">
        <div className="flex justify-end gap-1">
          <button type="button" onClick={() => setEditing(true)} disabled={busy || editing} aria-label="Rename" title="Rename" className={iconBtn}>
            <Pencil size={15} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => run(() => updateBrand(brand._id, { isActive: !brand.isActive }))}
            disabled={busy}
            aria-label={brand.isActive ? 'Hide' : 'Show'}
            title={brand.isActive ? 'Hide from the add-product list' : 'Show again'}
            className={iconBtn}
          >
            {brand.isActive ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy || brand.productCount > 0}
            aria-label="Delete"
            title={brand.productCount > 0 ? 'In use by products. Hide it instead.' : 'Delete'}
            className={`${iconBtn} hover:text-sale`}
          >
            <Trash2 size={15} strokeWidth={1.5} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<AdminBrand[] | null>(null);
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listAdminBrands()
      .then(setBrands)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    setError(null);
    try {
      await createBrand(newName.trim());
      setNewName('');
      load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl">Brands</h1>
      <p className="mt-1 text-sm text-muted">
        Hidden brands don't appear when adding products, but their existing products stay on sale.
      </p>

      <form onSubmit={handleAdd} className="mt-6 flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New brand name, e.g. Moncler"
          maxLength={60}
          className={`${inputClass} w-72`}
        />
        <button type="submit" disabled={adding || !newName.trim()} className="bg-accent px-5 py-2 text-sm text-white disabled:opacity-50">
          {adding ? 'Adding…' : 'Add brand'}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-4 flex items-start justify-between gap-4 border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </p>
      )}

      {brands === null && !error && <div className="mt-6 h-40 animate-pulse bg-line" />}

      {brands && (
        <div className="mt-6 overflow-x-auto border border-line bg-surface">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-[0.1em] text-muted">
                <th className="px-4 py-3 font-normal">Name</th>
                <th className="px-4 py-3 font-normal">Slug</th>
                <th className="px-4 py-3 font-normal">Products</th>
                <th className="px-4 py-3 font-normal">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {brands.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted">
                    No brands yet. Add your first one above.
                  </td>
                </tr>
              )}
              {brands.map((b) => (
                <BrandRow key={b._id} brand={b} onChanged={load} onError={setError} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-xs text-muted">
        Renaming a brand also changes its web address (slug), so old links to that brand's page will stop working.
      </p>
    </div>
  );
}