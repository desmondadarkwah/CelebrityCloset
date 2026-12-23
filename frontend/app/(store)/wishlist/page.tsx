'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/lib/wishlist-store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { ProductCard } from '@/components/product/ProductCard';
import type { ProductListItem } from '@/types/product';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

export default function WishlistPage() {
  const mounted = useHasMounted();
  const items = useWishlist((s) => s.items);
  const [products, setProducts] = useState<ProductListItem[] | null>(null);

  // Load each saved product fresh, for today's price, stock and sale badge
  useEffect(() => {
    if (!mounted) return;
    const saved = useWishlist.getState().items;
    if (saved.length === 0) {
      setProducts([]);
      return;
    }

    let cancelled = false;
    Promise.all(
      saved.map(async (item) => {
        try {
          const res = await fetch(`${API}/products/${encodeURIComponent(item.slug)}`, { cache: 'no-store' });
          if (res.status === 404) {
            useWishlist.getState().remove(item.productId); // the product no longer exists
            return null;
          }
          const json = await res.json();
          return json?.success ? (json.data as ProductListItem) : null;
        } catch {
          return null;
        }
      })
    ).then((list) => {
      if (!cancelled) setProducts(list.filter((p): p is ProductListItem => p !== null));
    });

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  // Un-hearting on this page removes the card straight away
  const savedIds = new Set(items.map((i) => i.productId));
  const visible = products?.filter((p) => savedIds.has(p._id)) ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Saved items</h1>
      {mounted && visible && visible.length > 0 && (
        <p className="mt-2 text-sm text-muted">
          {visible.length} {visible.length === 1 ? 'item' : 'items'}. Saved on this device.
        </p>
      )}

      {(!mounted || visible === null) && (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse bg-line" />
          ))}
        </div>
      )}

      {mounted && visible?.length === 0 && (
        <div className="mt-8 border border-line bg-surface p-12 text-center">
          <Heart size={28} strokeWidth={1.25} className="mx-auto text-muted" />
          <p className="mt-3 font-display text-2xl">Nothing saved yet</p>
          <p className="mt-2 text-sm text-muted">Tap the ♡ on any product to save it for later.</p>
          <Link href="/shop/new-in" className="mt-6 inline-block bg-accent px-6 py-3 text-sm text-white">
            Browse new in
          </Link>
        </div>
      )}

      {mounted && visible && visible.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}