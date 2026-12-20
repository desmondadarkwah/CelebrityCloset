import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getProducts } from '@/lib/products';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';

export const metadata: Metadata = {
  title: 'Shop all',
  description: 'Browse authentic branded clothing, sneakers, fragrances, bags and gift sets.',
};

async function ProductResults() {
  const { data: products, pagination } = await getProducts({ limit: 24 });

  if (products.length === 0) {
    return <p className="mt-10 text-muted">No products yet. Check back soon.</p>;
  }

  return (
    <>
      <p className="mt-2 text-sm text-muted">{pagination?.total ?? products.length} items</p>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </>
  );
}

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Shop all</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductResults />
      </Suspense>
    </div>
  );
}