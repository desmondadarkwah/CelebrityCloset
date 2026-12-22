'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  updateProduct,
  getBrands,
  getCategoryTree,
  flattenCategories,
  type BrandOption,
} from '@/lib/admin-products';
import type { AdminProductDetail, ProductStatus } from '@/types/admin';

const input = 'w-full border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-ink';
const label = 'mb-1.5 block text-xs text-muted';

const STATUSES: { value: ProductStatus; label: string; hint: string }[] = [
  { value: 'published', label: 'Published', hint: 'Live in the shop' },
  { value: 'draft', label: 'Draft', hint: 'Hidden, still being prepared' },
  { value: 'archived', label: 'Archived', hint: 'Removed from the shop, kept for records' },
];

type Props = {
  product: AdminProductDetail;
  onSaved: (product: AdminProductDetail) => void;
};

export function ProductDetailsForm({ product, onSaved }: Props) {
  const [brands, setBrands] = useState<BrandOption[]>([]);
  const [categories, setCategories] = useState<{ _id: string; label: string }[]>([]);

  const [title, setTitle] = useState(product.title);
  const [brandId, setBrandId] = useState(product.brand._id);
  const [categoryId, setCategoryId] = useState(product.category._id);
  const [description, setDescription] = useState(product.description);
  const [details, setDetails] = useState(product.details.join('\n'));
  const [status, setStatus] = useState<ProductStatus>(product.status);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    getBrands().then(setBrands).catch(() => {});
    getCategoryTree()
      .then((tree) => setCategories(flattenCategories(tree)))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const updated = await updateProduct(product._id, {
        title: title.trim(),
        brand: brandId,
        category: categoryId,
        description: description.trim(),
        details: details.split('\n').map((d) => d.trim()).filter(Boolean),
        status,
      });
      onSaved(updated);
      setMessage({ type: 'ok', text: 'Saved' });
    } catch (err) {
      setMessage({ type: 'error', text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border border-line bg-surface p-5">
      <h2 className="text-sm font-medium">Details</h2>

      <div>
        <label htmlFor="title" className={label}>Product name</label>
        <input id="title" required minLength={2} value={title} onChange={(e) => setTitle(e.target.value)} className={input} />
        <p className="mt-1 text-xs text-muted">The web address stays /products/{product.slug} even if you rename it.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="brand" className={label}>Brand</label>
          <select id="brand" value={brandId} onChange={(e) => setBrandId(e.target.value)} className={input}>
            {brands.map((b) => (
              <option key={b._id} value={b._id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="category" className={label}>Category</label>
          <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={input}>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={label}>Description</label>
        <textarea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className={input} />
      </div>

      <div>
        <label htmlFor="details" className={label}>Details (one per line)</label>
        <textarea id="details" rows={3} value={details} onChange={(e) => setDetails(e.target.value)} className={input} />
      </div>

      <div>
        <p className={label}>Visibility</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {STATUSES.map((s) => (
            <label key={s.value} className={`flex cursor-pointer items-start gap-2 border p-3 text-sm ${status === s.value ? 'border-ink' : 'border-line'}`}>
              <input type="radio" name="status" checked={status === s.value} onChange={() => setStatus(s.value)} className="mt-1" />
              <span>
                {s.label}
                <span className="block text-xs text-muted">{s.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={saving} className="bg-accent px-5 py-2.5 text-sm text-white disabled:opacity-50">
          {saving ? 'Saving…' : 'Save details'}
        </button>
        {message && (
          <p className={`text-sm ${message.type === 'ok' ? 'text-muted' : 'text-sale'}`}>{message.text}</p>
        )}
      </div>
    </form>
  );
}