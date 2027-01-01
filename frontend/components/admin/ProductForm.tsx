'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import {
  createProduct,
  createBrand,
  getBrands,
  getCategoryTree,
  flattenCategories,
  type BrandOption,
} from '@/lib/admin-products';
import type { ProductStatus } from '@/types/admin';

const input = 'w-full border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-ink';
const label = 'mb-1.5 block text-xs text-muted';

// Quick-add sizes for each category's size system
const PRESETS: Record<string, string[]> = {
  letter: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  'clothing-numeric': ['6', '8', '10', '12', '14', '16'],
  shoe: ['6', '7', '8', '9', '10', '11', '12'],
  'waist-length': ['30x30', '32x32', '34x32', '36x32'],
  'kids-age': ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
  volume: ['30ml', '50ml', '100ml'],
};

type Row = { key: number; option: string; price: string; compareAt: string; stock: string };

// "120" or "120.00" or "£120" → 12000 pence (or null if invalid)
function toPence(value: string): number | null {
  const cleaned = value.replace(/[£,\s]/g, '');
  if (!cleaned) return null;
  const pounds = Number(cleaned);
  return Number.isFinite(pounds) && pounds >= 0 ? Math.round(pounds * 100) : null;
}

let rowKey = 0;
const newRow = (option = '', price = ''): Row => ({ key: rowKey++, option, price, compareAt: '', stock: '1' });

export function ProductForm() {
  const router = useRouter();

  // Dropdown data
  const [brands, setBrands] = useState<BrandOption[]>([]);
  const [categories, setCategories] = useState<{ _id: string; label: string; sizeSystem: string }[]>([]);

  // Product fields
  const [title, setTitle] = useState('');
  const [brandId, setBrandId] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [addingBrand, setAddingBrand] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState('');
  const [colour, setColour] = useState('');
  const [status, setStatus] = useState<ProductStatus>('published');

  // Sizes
  const [rows, setRows] = useState<Row[]>([]);
  const [allPrice, setAllPrice] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getBrands().then(setBrands).catch(() => {});
    getCategoryTree()
      .then((tree) => setCategories(flattenCategories(tree)))
      .catch(() => {});
  }, []);

  const category = categories.find((c) => c._id === categoryId);
  const sizeSystem = category?.sizeSystem ?? 'one-size';
  const presets = PRESETS[sizeSystem] ?? [];
  const isOneSize = sizeSystem === 'one-size' || sizeSystem === 'dimensions';
  const optionField = sizeSystem === 'volume' ? 'volume' : 'size';
  const optionLabel =
    sizeSystem === 'volume' ? 'Volume' : sizeSystem === 'shoe' || sizeSystem === 'clothing-numeric' ? 'UK size' : 'Size';

  // When the category changes, reset the sizes to suit it
  useEffect(() => {
    setRows(isOneSize ? [newRow('One size')] : []);
  }, [categoryId, isOneSize]);

  const usedOptions = useMemo(() => new Set(rows.map((r) => r.option.trim().toLowerCase())), [rows]);

  const updateRow = (key: number, field: keyof Row, value: string) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [field]: value } : r)));

  // Returns the ID of the typed brand: reuses it if it already exists, otherwise creates it
  const ensureBrand = async (name: string): Promise<string> => {
    const existing = brands.find((b) => b.name.trim().toLowerCase() === name.toLowerCase());
    if (existing) return existing._id;

    const brand = await createBrand(name);
    setBrands((b) => [...b, brand].sort((x, y) => x.name.localeCompare(y.name)));
    return brand._id;
  };

  // The small "Add" button next to the new-brand box
  const addBrand = async () => {
    if (!newBrand.trim()) return;
    try {
      setBrandId(await ensureBrand(newBrand.trim()));
      setNewBrand('');
      setAddingBrand(false);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!categoryId) return setError('Choose a category.');
    if (rows.length === 0) return setError('Add at least one size.');

    const variants = [];
    for (const row of rows) {
      const price = toPence(row.price);
      const compareAt = row.compareAt ? toPence(row.compareAt) : undefined;
      const stock = Number(row.stock);
      const name = isOneSize ? 'this product' : row.option || 'a size';

      if (!isOneSize && !row.option.trim()) return setError('Every size needs a name.');
      if (price === null || price === 0) return setError(`Enter a valid price for ${name}.`);
      if (compareAt === null || (compareAt !== undefined && compareAt <= price))
        return setError(`The "was" price for ${name} must be higher than its price.`);
      if (!Number.isInteger(stock) || stock < 0) return setError(`Stock for ${name} must be a whole number.`);

      const options: Record<string, string> = {};
      if (!isOneSize) options[optionField] = row.option.trim();
      if (colour.trim()) options.colour = colour.trim();

      variants.push({ options, price, ...(compareAt !== undefined && { compareAtPrice: compareAt }), stock });
    }

    setSaving(true);
    try {
      // If a new brand name was typed but "Add" wasn't clicked, create (or reuse) it now
      let finalBrandId = brandId;
      if (addingBrand) {
        if (!newBrand.trim()) {
          setSaving(false);
          return setError('Type the new brand name, or choose an existing brand.');
        }
        finalBrandId = await ensureBrand(newBrand.trim());
        setBrandId(finalBrandId);
        setNewBrand('');
        setAddingBrand(false);
      }
      if (!finalBrandId) {
        setSaving(false);
        return setError('Choose a brand.');
      }

      const created = await createProduct({
        title: title.trim(),
        brand: finalBrandId,
        category: categoryId,
        description: description.trim() || undefined,
        details: details
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
        status,
        variants,
      });
      // Go straight to the edit page to add photos
      router.push(`/admin/products/${created._id}`);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* ---------- Basics ---------- */}
      <section className="space-y-4 border border-line bg-surface p-5">
        <h2 className="text-sm font-medium">Basics</h2>

        <div>
          <label htmlFor="title" className={label}>Product name</label>
          <input id="title" required minLength={2} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Nike Tech Fleece Set" className={input} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="brand" className={label}>Brand</label>
            {addingBrand ? (
              <div className="flex gap-2">
                <input autoFocus value={newBrand} onChange={(e) => setNewBrand(e.target.value)} placeholder="New brand name" className={input} />
                <button type="button" onClick={addBrand} className="bg-ink px-3 text-sm text-paper">Add</button>
              </div>
            ) : (
              <select id="brand" required value={brandId} onChange={(e) => setBrandId(e.target.value)} className={input}>
                <option value="">Choose a brand</option>
                {brands.map((b) => (
                  <option key={b._id} value={b._id}>{b.name}</option>
                ))}
              </select>
            )}
            <button type="button" onClick={() => setAddingBrand((a) => !a)} className="mt-1.5 text-xs text-muted underline underline-offset-4">
              {addingBrand ? 'Choose an existing brand' : '+ New brand'}
            </button>
          </div>

          <div>
            <label htmlFor="category" className={label}>Category</label>
            <select id="category" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={input}>
              <option value="">Choose a category</option>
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
          <textarea
            id="details"
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={'100% cotton\nRegular fit\nMachine washable'}
            className={input}
          />
        </div>
      </section>

      {/* ---------- Sizes, prices, stock ---------- */}
      <section className="space-y-4 border border-line bg-surface p-5">
        <h2 className="text-sm font-medium">Sizes, prices and stock</h2>

        {!categoryId ? (
          <p className="text-sm text-muted">Choose a category first. The right sizes will appear.</p>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="colour" className={label}>Colour (optional)</label>
                <input id="colour" value={colour} onChange={(e) => setColour(e.target.value)} placeholder="e.g. Black" className={input} />
              </div>
              {!isOneSize && (
                <div>
                  <label htmlFor="all-price" className={label}>Price for all sizes (£)</label>
                  <div className="flex gap-2">
                    <input id="all-price" inputMode="decimal" value={allPrice} onChange={(e) => setAllPrice(e.target.value)} placeholder="120" className={input} />
                    <button
                      type="button"
                      onClick={() => setRows((rs) => rs.map((r) => ({ ...r, price: allPrice })))}
                      className="whitespace-nowrap border border-ink px-3 text-sm"
                    >
                      Apply to all
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick-add size buttons */}
            {!isOneSize && presets.length > 0 && (
              <div>
                <p className={label}>Tap to add {optionLabel.toLowerCase()}s</p>
                <div className="flex flex-wrap gap-2">
                  {presets.map((p) => {
                    const used = usedOptions.has(p.toLowerCase());
                    return (
                      <button
                        key={p}
                        type="button"
                        disabled={used}
                        onClick={() => setRows((rs) => [...rs, newRow(p, allPrice)])}
                        className="border border-line px-3 py-1.5 text-sm hover:border-ink disabled:opacity-30"
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Rows */}
            {rows.length > 0 && (
              <div className="space-y-2">
                <div className="hidden grid-cols-[1fr_1fr_1fr_80px_32px] gap-2 text-xs text-muted sm:grid">
                  <span>{isOneSize ? '' : optionLabel}</span>
                  <span>Price (£)</span>
                  <span>Was (£), optional</span>
                  <span>Stock</span>
                  <span />
                </div>
                {rows.map((row) => (
                  <div key={row.key} className="grid grid-cols-2 gap-2 border-b border-line pb-3 sm:grid-cols-[1fr_1fr_1fr_80px_32px] sm:border-0 sm:pb-0">
                    {isOneSize ? (
                      <p className="flex items-center text-sm text-muted">One size</p>
                    ) : (
                      <input aria-label={optionLabel} value={row.option} onChange={(e) => updateRow(row.key, 'option', e.target.value)} placeholder={optionLabel} className={input} />
                    )}
                    <input aria-label="Price in pounds" inputMode="decimal" value={row.price} onChange={(e) => updateRow(row.key, 'price', e.target.value)} placeholder="Price" className={input} />
                    <input aria-label="Was price in pounds" inputMode="decimal" value={row.compareAt} onChange={(e) => updateRow(row.key, 'compareAt', e.target.value)} placeholder="Was" className={input} />
                    <input aria-label="Stock" inputMode="numeric" value={row.stock} onChange={(e) => updateRow(row.key, 'stock', e.target.value)} className={input} />
                    {!isOneSize && (
                      <button type="button" onClick={() => setRows((rs) => rs.filter((r) => r.key !== row.key))} aria-label="Remove size" className="flex items-center justify-center text-muted hover:text-sale">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {!isOneSize && (
              <button type="button" onClick={() => setRows((rs) => [...rs, newRow('', allPrice)])} className="flex items-center gap-1.5 text-sm underline underline-offset-4">
                <Plus size={14} /> Add a custom {optionLabel.toLowerCase()}
              </button>
            )}
          </>
        )}
      </section>

      {/* ---------- Visibility + save ---------- */}
      <section className="space-y-4 border border-line bg-surface p-5">
        <h2 className="text-sm font-medium">Visibility</h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          {(['published', 'draft'] as const).map((s) => (
            <label key={s} className={`flex flex-1 cursor-pointer items-start gap-3 border p-3 text-sm ${status === s ? 'border-ink' : 'border-line'}`}>
              <input type="radio" name="status" checked={status === s} onChange={() => setStatus(s)} className="mt-1" />
              <span>
                {s === 'published' ? 'Published' : 'Draft'}
                <span className="block text-xs text-muted">
                  {s === 'published' ? 'Live in the shop straight away' : 'Hidden until you publish it'}
                </span>
              </span>
            </label>
          ))}
        </div>
      </section>

      {error && (
        <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">{error}</p>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="bg-accent px-6 py-3 text-sm text-white disabled:opacity-50">
          {saving ? 'Saving…' : 'Save product'}
        </button>
        <button type="button" onClick={() => router.push('/admin/products')} className="px-4 text-sm text-muted underline">
          Cancel
        </button>
      </div>
    </form>
  );
}