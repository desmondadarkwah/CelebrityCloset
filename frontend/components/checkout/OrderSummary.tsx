'use client';

import Image from 'next/image';
import type { CartItem } from '@/lib/cart-store';
import { Price } from '@/components/locale/Price';
import { useLocale } from '@/lib/locale-store';
import { useHasMounted } from '@/hooks/useHasMounted';

type Props = {
  items: CartItem[];
  subtotal: number;
  shippingCost: number | null; // null = not chosen yet
  discount?: number;           // pence off
  discountCode?: string | null;
  children?: React.ReactNode;  // the discount code box
};

export function OrderSummary({ items, subtotal, shippingCost, discount = 0, discountCode, children }: Props) {
  const mounted = useHasMounted();
  const currency = useLocale((s) => s.country.currency);
  const total = subtotal - discount + (shippingCost ?? 0);

  return (
    <div className="border border-line bg-surface p-6">
      <h2 className="text-sm font-medium">Order summary</h2>

      <ul className="mt-4 divide-y divide-line">
        {items.map((item) => (
          <li key={item.variantId} className="flex gap-4 py-4">
            <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-paper">
              {item.image && (
                <Image src={item.image} alt={item.title} fill sizes="64px" className="object-cover" />
              )}
              <span className="absolute -right-0 -top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-paper">
                {item.quantity}
              </span>
            </div>
            <div className="flex flex-1 justify-between gap-3 text-sm">
              <div>
                <p>{item.title}</p>
                <p className="text-xs text-muted">{item.optionLabel}</p>
              </div>
              <Price pence={item.price * item.quantity} />
            </div>
          </li>
        ))}
      </ul>

      {children}

      <dl className="space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd><Price pence={subtotal} /></dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between">
            <dt className="text-muted">Discount{discountCode ? ` (${discountCode})` : ''}</dt>
            <dd className="text-sale">
              −<Price pence={discount} />
            </dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-muted">Delivery</dt>
          <dd>
            {shippingCost === null ? (
              <span className="text-muted">Choose an option</span>
            ) : shippingCost === 0 ? (
              'Free'
            ) : (
              <Price pence={shippingCost} />
            )}
          </dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-base font-medium">
          <dt>Total</dt>
          <dd><Price pence={total} /></dd>
        </div>
      </dl>

      {mounted && currency !== 'GBP' && (
        <p className="mt-3 text-xs text-muted">
          Prices shown in {currency} are approximate. You'll be charged in GBP (£).
        </p>
      )}
    </div>
  );
}