'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { listAdminProducts } from '@/lib/admin-products';
import { formatPrice } from '@/lib/format';
import type { AdminProductListItem, Pagination, ProductStatus } from '@/types/admin';

const TABS: { label: string; status?: ProductStatus }[] = [
  { label: 'All' },
  { label: 'Published', status: 'published' },
  { label: 'Drafts', status: 'draft' },
  { label: 'Archived', status: 'archived' },
];

const STATUS_STYLE: Record<ProductStatus, string> = {
  published: 'bg-accent text-white',
  draft: 'border border-ink text-ink',
  archived: 'bg-line text-muted',
};

const STATUS_LABEL: Record<ProductStatus, string> = {
  published: 'Published',
  draft: 'Draft',
  archived: 'Archived',
};

export default function AdminProductsPage() {
  const [status, setStatus] = useState<ProductStatus | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<AdminProductListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listAdminProducts({ page, status, q: query || undefined });
      setProducts(res.data);
      setPagination(res.pagination ?? null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page, status, query]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setQuery(search.trim());
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">Products</h1>
        <Link href="/admin/products/new" className="flex items-center gap-2 bg-accent px-5 py-2.5 text-sm text-white">
          <Plus size={16} /> Add product
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mt-6 flex max-w-md border border-line bg-surface">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products"
          className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm outline-none"
        />
        <button type="submit" aria-label="Search products" className="px-4">
          <Search size={16} strokeWidth={1.5} />
        </button>
      </form>

      {/* Status tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-line pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => {
              setStatus(tab.status);
              setPage(1);
            }}
            className={`whitespace-nowrap px-3 py-1.5 text-sm ${
              status === tab.status ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 text-sm text-sale">{error}</p>}

      {/* Products */}
      <div className="mt-4 border border-line bg-surface">
        {loading ? (
          <p className="p-6 text-sm text-muted">Loading products…</p>
        ) : products.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-muted">No products here yet.</p>
            <Link href="/admin/products/new" className="mt-4 inline-block text-sm underline underline-offset-4">
              Add your first product
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {products.map((p) => (
              <li key={p._id}>
                <Link
                  href={`/admin/products/${p._id}`}
                  className="flex items-center gap-4 px-4 py-3 text-sm transition-colors hover:bg-paper"
                >
                  <div className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden bg-paper">
                    {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="48px" className="object-cover" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.title}</p>
                    <p className="truncate text-xs text-muted">
                      {p.brand?.name ?? 'No brand'} · {p.category?.name ?? 'No category'}
                    </p>
                  </div>

                  <div className="hidden text-right sm:block">
                    <p>{p.priceFrom ? `From ${formatPrice(p.priceFrom)}` : '—'}</p>
                    <p className={`text-xs ${p.inStock ? 'text-muted' : 'text-sale'}`}>
                      {p.inStock ? 'In stock' : 'Out of stock'}
                    </p>
                  </div>

                  <span className={`whitespace-nowrap px-2 py-0.5 text-xs ${STATUS_STYLE[p.status]}`}>
                    {STATUS_LABEL[p.status]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-muted">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} products
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex items-center border border-line px-3 py-1.5 disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="flex items-center border border-line px-3 py-1.5 disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}