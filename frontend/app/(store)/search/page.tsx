import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import Form from 'next/form';
import { Search } from 'lucide-react';
import { getProducts } from '@/lib/products';
import { ProductCard } from '@/components/product/ProductCard';

export const metadata: Metadata = {
  title: 'Search',
  robots: { index: false }, // search pages shouldn't appear in Google
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

const SUGGESTIONS = ['Nike', 'Tech Fleece', 'Puffer', 'Tracksuit', 'Perfume', 'Bag'];

function SearchBox({ term }: { term: string }) {
  return (
    <Form action="/search" className="flex items-center gap-3 border-b border-ink pb-3">
      <Search size={20} strokeWidth={1.5} className="shrink-0 text-muted" />
      <input
        key={term}
        name="q"
        type="search"
        defaultValue={term}
        maxLength={100}
        placeholder="Search brands, sneakers, fragrances…"
        aria-label="Search products"
        className="w-full bg-transparent text-lg outline-none placeholder:text-muted"
      />
      <button type="submit" className="shrink-0 bg-accent px-5 py-2 text-sm text-white">
        Search
      </button>
    </Form>
  );
}

async function Results({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const term = (Array.isArray(raw) ? raw[0] : raw ?? '').trim().slice(0, 100);

  // No search yet: just the box and suggestions
  if (!term) {
    return (
      <>
        <SearchBox term="" />
        <div className="mt-8 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="border border-line px-4 py-2 text-sm hover:border-ink">
              {s}
            </Link>
          ))}
        </div>
      </>
    );
  }

  const res = await getProducts({ q: term, limit: 48 });
  const products = res.data;
  const total = (res as { pagination?: { total: number } }).pagination?.total ?? products.length;

  return (
    <>
      <SearchBox term={term} />

      <p className="mt-8 text-sm text-muted">
        {total === 0 ? 'No results' : `${total} ${total === 1 ? 'result' : 'results'}`} for{' '}
        <strong className="text-ink">“{term}”</strong>
      </p>

      {products.length === 0 ? (
        <div className="mt-8 border border-line bg-surface p-10 text-center">
          <p className="font-display text-2xl">Nothing found</p>
          <p className="mt-2 text-sm text-muted">Check the spelling, or try a brand or product type.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="border border-line bg-paper px-4 py-2 text-sm hover:border-ink">
                {s}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Search</h1>
      <div className="mt-8">
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] animate-pulse bg-line" />
              ))}
            </div>
          }
        >
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}