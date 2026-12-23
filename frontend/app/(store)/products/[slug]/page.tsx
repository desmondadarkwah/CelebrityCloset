import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { getProductBySlug } from '@/lib/products';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductPurchase } from '@/components/product/ProductPurchase';
import { ProductRatingLink } from '@/components/product/ProductRatingLink';
import { ProductReviews } from '@/components/product/ProductReviews';
import { WishlistButton } from '@/components/product/WishlistButton';

type Props = { params: Promise<{ slug: string }> };

async function ProductView({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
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

          {/* Save for later */}
          <div className="mt-3">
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