import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategoryByPath, getCategoryTitle } from '@/lib/categories';
import { ProductListing } from '@/components/product/ProductListing';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';

type Props = {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  const key = path.join('/');

  if (key === 'new-in') {
    return {
      title: 'New in',
      description: 'The latest authentic branded clothing, sneakers, fragrances and gift sets at Celebrity Closet.',
      alternates: { canonical: '/shop/new-in' },
    };
  }
  if (key === 'sale') {
    return {
      title: 'Sale',
      description: 'Reduced prices on authentic branded fashion, sneakers and fragrance, while stock lasts.',
      alternates: { canonical: '/shop/sale' },
    };
  }

  const title = await getCategoryTitle(key);
  if (!title) return { title: 'Not found' };

  return {
    title,
    description: `Shop ${title} at Celebrity Closet. Authentic branded pieces, checked by hand and shipped from the UK.`,
    alternates: { canonical: `/shop/${key}` },
  };
}

function PageShell({
  title,
  crumbs,
  children,
}: {
  title: string;
  crumbs: { label: string; href: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-ink">Home</Link></li>
          {crumbs.map((c) => (
            <li key={c.href} className="flex items-center gap-2">
              <span aria-hidden>/</span>
              <Link href={c.href} className="hover:text-ink">{c.label}</Link>
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="mt-4 font-display text-4xl md:text-5xl">{title}</h1>
      {children}
    </div>
  );
}

async function CategoryView({ params, searchParams }: Props) {
  const { path } = await params;
  const sp = await searchParams;
  const key = path.join('/');
  const sort = typeof sp.sort === 'string' ? sp.sort : 'newest';

  // Special collections that aren't categories
  if (key === 'new-in') {
    return (
      <PageShell title="New in" crumbs={[{ label: 'New in', href: '/shop/new-in' }]}>
        <ProductListing query={{}} sort={sort} />
      </PageShell>
    );
  }

  if (key === 'sale') {
    return (
      <PageShell title="Sale" crumbs={[{ label: 'Sale', href: '/shop/sale' }]}>
        <p className="mt-2 text-sm text-muted">
          Reduced prices on selected sizes, while stock lasts. Discounts apply to the sizes marked on each product.
        </p>
        <ProductListing query={{ onSale: 'true' }} sort={sort} />
      </PageShell>
    );
  }

  // Real categories: men, men/footwear, women/clothing, ...
  const category = await getCategoryByPath(key);
  if (!category) notFound();

  const crumbs = category.breadcrumb.map((c, i) => ({
    label: c.name,
    href: `/shop/${category.breadcrumb.slice(0, i + 1).map((b) => b.slug).join('/')}`,
  }));

  return (
    <PageShell title={category.name} crumbs={crumbs}>
      {category.children.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {category.children.map((child) => (
            <Link
              key={child._id}
              href={`/shop/${key}/${child.slug}`}
              className="border border-line bg-surface px-4 py-2 text-sm transition-colors hover:border-ink"
            >
              {child.name}
            </Link>
          ))}
        </div>
      )}

      <ProductListing query={{ category: category._id }} sort={sort} />
    </PageShell>
  );
}

export default function CategoryPage(props: Props) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 md:px-8"><ProductGridSkeleton /></div>}>
      <CategoryView {...props} />
    </Suspense>
  );
}