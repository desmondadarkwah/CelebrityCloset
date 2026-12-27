import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductListing } from '@/components/product/ProductListing';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';
import { getBrands } from '@/lib/brands';

export const metadata: Metadata = {
  title: 'Shop all',
  description: 'Browse authentic branded clothing, sneakers, fragrances, bags and gift sets.',
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const chip = 'border px-4 py-2 text-sm transition-colors';

async function ShopResults({ searchParams }: Props) {
  const sp = await searchParams;
  const sort = typeof sp.sort === 'string' ? sp.sort : 'newest';
  const brandSlug = typeof sp.brand === 'string' ? sp.brand : undefined;

  const brands = await getBrands();
  const brand = brandSlug ? brands.find((b) => b.slug === brandSlug) : undefined;
  if (brandSlug && !brand) notFound(); // e.g. /shop?brand=made-up

  return (
    <>
      {/* Breadcrumb + title */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-ink">Home</Link></li>
          <li className="flex items-center gap-2">
            <span aria-hidden>/</span>
            <Link href="/shop" className="hover:text-ink">Shop all</Link>
          </li>
          {brand && (
            <li className="flex items-center gap-2">
              <span aria-hidden>/</span>
              <span className="text-ink">{brand.name}</span>
            </li>
          )}
        </ol>
      </nav>
      <h1 className="mt-4 font-display text-4xl md:text-5xl">{brand ? brand.name : 'Shop all'}</h1>

      {/* Brand buttons */}
      {brands.length > 1 && (
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/shop"
            className={`${chip} ${!brand ? 'border-ink bg-ink text-paper' : 'border-line bg-surface hover:border-ink'}`}
          >
            All brands
          </Link>
          {brands.map((b) => (
            <Link
              key={b._id}
              href={`/shop?brand=${b.slug}`}
              aria-current={brand?.slug === b.slug ? 'page' : undefined}
              className={`${chip} ${
                brand?.slug === b.slug ? 'border-ink bg-ink text-paper' : 'border-line bg-surface hover:border-ink'
              }`}
            >
              {b.name}
            </Link>
          ))}
        </div>
      )}

      <ProductListing query={{ brand: brand?.slug }} sort={sort} />
    </>
  );
}

export default function ShopPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <Suspense fallback={<ProductGridSkeleton />}>
        <ShopResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}