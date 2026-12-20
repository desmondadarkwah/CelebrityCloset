import Image from 'next/image';
import Link from 'next/link';
import type { ProductListItem } from '@/types/product';
import { Price } from '@/components/locale/Price';

export function ProductCard({ product }: { product: ProductListItem }) {
  const [primary, secondary] = product.images;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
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

        {!product.inStock && (
          <span className="absolute left-3 top-3 bg-paper px-2 py-1 text-[11px] uppercase tracking-wider">
            Sold out
          </span>
        )}
      </div>

      <div className="mt-3 space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted">{product.brand?.name}</p>
        <h3 className="text-sm leading-snug">{product.title}</h3>
        <p className="text-sm"><Price pence={product.priceFrom} /></p>
      </div>
    </Link>
  );
}