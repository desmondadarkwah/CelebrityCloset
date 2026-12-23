import Image from 'next/image';
import Link from 'next/link';
import type { ProductListItem } from '@/types/product';
import { Price } from '@/components/locale/Price';
import { StarRating } from './StarRating';
import { WishlistButton } from './WishlistButton';

export function ProductCard({ product }: { product: ProductListItem }) {
  const [primary, secondary] = product.images;
  const ratingCount = product.ratingCount ?? 0;
  const ratingAvg = product.ratingAvg ?? 0;
  const discount = product.onSale && product.maxDiscount ? product.maxDiscount : 0;

  return (
    <div className="group relative">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-surface">
          {primary ? (
            <Image
              src={primary.url}
              alt={primary.alt ?? product.title}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
              className={`object-cover transition-opacity duration-500 ${
                secondary ? 'group-hover:opacity-0' : ''
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted">No image</div>
          )}

          {/* Second photo fades in on hover (desktop) */}
          {secondary && (
            <Image
              src={secondary.url}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
              className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}

          {/* Badges */}
          {!product.inStock ? (
            <span className="absolute left-3 top-3 bg-paper px-2 py-1 text-[11px] uppercase tracking-wider">
              Sold out
            </span>
          ) : (
            discount > 0 && (
              <span className="absolute left-3 top-3 bg-sale px-2 py-1 text-[11px] uppercase tracking-wider text-white">
                Up to −{discount}%
              </span>
            )
          )}
        </div>

        <div className="mt-3 space-y-1">
          <p className="text-xs uppercase tracking-wider text-muted">{product.brand?.name}</p>
          <h3 className="text-sm leading-snug">{product.title}</h3>

          {/* Stars: only once the product has an approved review */}
          {ratingCount > 0 && (
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <StarRating rating={ratingAvg} size={11} />
              <span>
                {ratingAvg.toFixed(1)} ({ratingCount})
              </span>
            </p>
          )}

          <p className="text-sm"><Price pence={product.priceFrom} /></p>
        </div>
      </Link>

      {/* Heart sits OUTSIDE the link, so tapping it doesn't open the product */}
      <div className="absolute right-3 top-3 z-10">
        <WishlistButton
          product={{
            _id: product._id,
            slug: product.slug,
            title: product.title,
            brandName: product.brand?.name,
            image: primary?.url,
          }}
        />
      </div>
    </div>
  );
}