'use client';

import { useEffect, useState } from 'react';
import type { PublicVariant } from '@/types/product';
import { Price } from '@/components/locale/Price';
import { convertSize, supportsConversion, SIZE_REGIONS, type SizeRegion } from '@/lib/sizes';
import { useCart } from '@/lib/cart-store';

const REGION_KEY = 'cc-size-region';

type Props = {
  variants: PublicVariant[];
  sizeSystem: string;
  product: { _id: string; slug: string; title: string; brandName: string; image?: string };
};

export function ProductPurchase({ variants, sizeSystem, product }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(
    variants.length === 1 ? variants[0]._id : null
  );
  const [region, setRegion] = useState<SizeRegion>('UK');
  const canConvert = supportsConversion(sizeSystem);
  const addItem = useCart((s) => s.addItem);

  // Remember the customer's preferred size system (loaded after the page appears)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REGION_KEY) as SizeRegion | null;
      if (saved && SIZE_REGIONS.includes(saved)) setRegion(saved);
    } catch {
      /* storage blocked: keep UK */
    }
  }, []);

  const chooseRegion = (r: SizeRegion) => {
    setRegion(r);
    try {
      localStorage.setItem(REGION_KEY, r);
    } catch {
      /* ignore */
    }
  };

  const label = (v: PublicVariant) => {
    const raw = v.options.size ?? v.options.volume ?? 'One size';
    return canConvert && v.options.size ? convertSize(raw, sizeSystem, region) : raw;
  };

  const selected = variants.find((v) => v._id === selectedId) ?? null;
  const prices = variants.map((v) => v.price);
  const lowest = Math.min(...prices);
  const pricesDiffer = new Set(prices).size > 1;
  const price = selected?.price ?? lowest;
  const compareAt = selected ? selected.compareAtPrice : undefined;
  const allSoldOut = variants.every((v) => v.available === 0);

  return (
    <div>
      {/* Price */}
      <div className="flex items-baseline gap-3">
        <p className={`text-xl ${compareAt ? 'text-sale' : ''}`}>
          {!selected && pricesDiffer && <span className="text-sm text-muted">From </span>}
          <Price pence={price} />
        </p>
        {compareAt && (
          <>
            <p className="text-muted line-through"><Price pence={compareAt} /></p>
            <span className="bg-sale px-2 py-0.5 text-xs text-white">
              -{Math.round((1 - price / compareAt) * 100)}%
            </span>
          </>
        )}
      </div>

      {/* Sizes */}
      {variants.length > 1 && (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">
              Size{selected && <span className="font-normal text-muted">: {label(selected)}</span>}
            </p>

            <div className="flex items-center gap-4">
              {canConvert && (
                <div className="flex border border-line text-xs" role="group" aria-label="Size system">
                  {SIZE_REGIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => chooseRegion(r)}
                      aria-pressed={region === r}
                      className={`px-2.5 py-1 ${region === r ? 'bg-ink text-paper' : 'hover:bg-ink/5'}`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
              <button type="button" className="text-xs text-muted underline underline-offset-4">
                Size guide
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
            {variants.map((v) => {
              const soldOut = v.available === 0;
              const isSelected = v._id === selectedId;
              return (
                <button
                  key={v._id}
                  type="button"
                  disabled={soldOut}
                  onClick={() => setSelectedId(v._id)}
                  aria-pressed={isSelected}
                  className={`border py-3 text-sm transition-colors ${isSelected ? 'border-ink bg-ink text-paper' : 'border-line bg-surface hover:border-ink'
                    } ${soldOut ? 'cursor-not-allowed text-muted line-through opacity-50 hover:border-line' : ''}`}
                >
                  {label(v)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Stock message */}
      <p className="mt-4 h-5 text-sm">
        {selected?.isLowStock && <span className="text-sale">Only {selected.available} left</span>}
        {selected && !selected.isLowStock && selected.available > 0 && (
          <span className="text-muted">In stock</span>
        )}
      </p>

      {/* Add to bag (connected to the cart in a later step) */}
      <button
        type="button"
        onClick={() =>
          selected &&
          addItem({
            variantId: selected._id,
            productId: product._id,
            slug: product.slug,
            title: product.title,
            brand: product.brandName,
            image: product.image,
            optionLabel: label(selected),
            price: selected.price,
            maxQuantity: selected.available,
          })
        }
        disabled={!selected || allSoldOut}
        className="mt-4 w-full bg-accent py-4 text-sm text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
      >
        {allSoldOut ? 'Sold out' : selected ? 'Add to bag' : 'Select a size'}
      </button>
    </div>
  );
}