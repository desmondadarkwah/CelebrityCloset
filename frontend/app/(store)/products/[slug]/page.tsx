import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { getProductBySlug, getProductMeta } from '@/lib/products';
import { SITE_URL } from '@/lib/site';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductPurchase } from '@/components/product/ProductPurchase';
import { ProductRatingLink } from '@/components/product/ProductRatingLink';
import { ProductReviews } from '@/components/product/ProductReviews';
import { WishlistButton } from '@/components/product/WishlistButton';
import { ShareButton } from '@/components/product/ShareButton';
import type { ProductDetail } from '@/types/product';

type Props = { params: Promise<{ slug: string }> };

// Title, description and link-preview photo (from a cached copy, so it's fast)
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const meta = await getProductMeta(slug);
  if (!meta) return { title: 'Product not found' };

  const title = meta.brand && !meta.title.startsWith(meta.brand) ? `${meta.brand} ${meta.title}` : meta.title;
  const description =
    (meta.description || `Shop the ${title} at Celebrity Closet. Authentic, checked by hand and shipped from the UK.`)
      .replace(/\s+/g, ' ')
      .slice(0, 155);

  return {
    title,
    description,
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      type: 'website',
      title,
      description,
      url: `/products/${slug}`,
      ...(meta.image && { images: [{ url: meta.image.url, alt: meta.image.alt }] }),
    },
  };
}

// What Google reads: price, stock, brand, rating. Built from LIVE data
function productJsonLd(product: ProductDetail) {
  const prices = product.variants.map((v) => v.price);
  const inStock = product.variants.some((v) => v.available > 0);
  const low = prices.length ? Math.min(...prices) : product.priceFrom;
  const high = prices.length ? Math.max(...prices) : product.priceFrom;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: product.images.map((i) => i.url),
    description: product.description || undefined,
    brand: { '@type': 'Brand', name: product.brand.name },
    url: `${SITE_URL}/products/${product.slug}`,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'GBP',
      lowPrice: (low / 100).toFixed(2),
      highPrice: (high / 100).toFixed(2),
      offerCount: product.variants.length,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    ...(product.ratingCount > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.ratingAvg,
        reviewCount: product.ratingCount,
      },
    }),
  };
}

async function ProductView({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      {/* Structured data for Google (the "<" escape stops it breaking out of the script tag) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)).replace(/</g, '\\u003c') }}
      />

      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <ProductGallery images={product.images} title={product.title} />

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Link
            href={`/shop?brand=${product.brand.slug}`}
            className="text-xs uppercase tracking-[0.2em] text-muted hover:text-ink"
          >
            {product.brand.name}
          </Link>
          <h1 className="mt-2 font-display text-4xl leading-tight md:text-5xl">{product.title}</h1>

          {/* Stars: only shown once the product has an approved review */}
          <ProductRatingLink productId={product._id} />

          <div className="mt-6">
            <ProductPurchase
              variants={product.variants}
              sizeSystem={product.category.sizeSystem}
              product={{
                _id: product._id,
                slug: product.slug,
                title: product.title,
                brandName: product.brand.name,
                image: product.images[0]?.url,
              }}
            />
          </div>

          {/* Save for later + Share */}
          <div className="mt-3 flex gap-2">
            <div className="flex-1">
              <WishlistButton
                variant="page"
                product={{
                  _id: product._id,
                  slug: product.slug,
                  title: product.title,
                  brandName: product.brand.name,
                  image: product.images[0]?.url,
                }}
              />
            </div>
            <ShareButton title={product.title} slug={product.slug} />
          </div>

          {/* Trust points */}
          <ul className="mt-8 space-y-3 border-t border-line pt-6 text-sm">
            <li className="flex items-center gap-3">
              <ShieldCheck size={18} strokeWidth={1.5} /> Authenticity guaranteed
            </li>
            <li className="flex items-center gap-3">
              <Truck size={18} strokeWidth={1.5} /> UK delivery in 1–3 working days
            </li>
            <li className="flex items-center gap-3">
              <RotateCcw size={18} strokeWidth={1.5} /> 14-day returns
            </li>
          </ul>

          {product.description && (
            <div className="mt-8 border-t border-line pt-6">
              <h2 className="text-sm font-medium">Description</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
                {product.description}
              </p>
            </div>
          )}

          {product.details.length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm font-medium">Details</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
                {product.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Reviews: full width, below the photos and size picker */}
      <ProductReviews productId={product._id} />
    </div>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
          <div className="aspect-[4/5] max-w-2xl animate-pulse bg-line" />
        </div>
      }
    >
      <ProductView params={params} />
    </Suspense>
  );
}