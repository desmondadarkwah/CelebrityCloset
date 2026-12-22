import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ProductListing } from '@/components/product/ProductListing';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';

export const metadata: Metadata = {
  title: 'Shop all',
  description: 'Browse authentic branded clothing, sneakers, fragrances, bags and gift sets.',
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function ShopResults({ searchParams }: Props) {
  const sp = await searchParams;
  const sort = typeof sp.sort === 'string' ? sp.sort : 'newest';
  const brand = typeof sp.brand === 'string' ? sp.brand : undefined;

  return <ProductListing query={{ brand }} sort={sort} />;
}

export default function ShopPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Shop all</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ShopResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}