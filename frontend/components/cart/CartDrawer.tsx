'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Minus, Plus } from 'lucide-react';
import { useCart, cartCount, cartSubtotal, MAX_PER_ITEM } from '@/lib/cart-store';
import { useLocale } from '@/lib/locale-store';
import { useShippingCountries } from '@/hooks/useShippingCountries';
import { formatPrice } from '@/lib/format';

export function CartDrawer() {
  const { items, isOpen, close, removeItem, setQuantity } = useCart();
  const countryCode = useLocale((s) => s.country.code);
  const countries = useShippingCountries();

  // Lock page scroll and close on Escape while open
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  const count = cartCount(items);
  const subtotal = cartSubtotal(items);

  // The real free-delivery threshold for the visitor's country (from the admin's Shipping settings).
  // Hidden if we don't ship there, or delivery there is never free
  const country = countries?.find((c) => c.code === countryCode);
  const thresholds = (country?.zone.methods ?? [])
    .map((m) => m.freeOver)
    .filter((n): n is number => n != null);
  const threshold = thresholds.length ? Math.min(...thresholds) : null;
  const where = !country ? '' : country.code === 'GB' ? 'free UK delivery' : `free delivery to ${country.name}`;
  const remaining = threshold != null ? threshold - subtotal : 0;
  const progress = threshold ? Math.min(100, (subtotal / threshold) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Your bag">
      <div className="absolute inset-0 bg-ink/40" onClick={close} />

      <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <p className="font-display text-2xl">Your bag {count > 0 && <span className="text-base text-muted">({count})</span>}</p>
          <button
            type="button"
            onClick={close}
            aria-label="Close bag"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        {items.length === 0 ? (
          /* Empty state */
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="font-display text-2xl">Your bag is empty</p>
            <p className="mt-2 text-sm text-muted">Find something you love.</p>
            <Link href="/shop/new-in" onClick={close} className="mt-6 bg-accent px-6 py-3 text-sm text-white">
              Shop new in
            </Link>
          </div>
        ) : (
          <>
            {/* Free delivery progress: only when the visitor's country has a threshold */}
            {threshold != null && (
              <div className="border-b border-line px-6 py-4">
                <p className="text-sm">
                  {remaining > 0 ? (
                    <>You're <strong>{formatPrice(remaining)}</strong> away from {where}</>
                  ) : (
                    <>You've unlocked <strong>{where}</strong></>
                  )}
                </p>
                <div className="mt-2 h-1 bg-line">
                  <div className="h-1 bg-accent transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {/* Items */}
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {items.map((item) => {
                const limit = Math.min(item.maxQuantity, MAX_PER_ITEM);
                return (
                  <li key={item.variantId} className="flex gap-4 py-5">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={close}
                      className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-surface"
                    >
                      {item.image && (
                        <Image src={item.image} alt={item.title} fill sizes="80px" className="object-cover" />
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-muted">{item.brand}</p>
                          <Link href={`/products/${item.slug}`} onClick={close} className="text-sm hover:underline">
                            {item.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted">{item.optionLabel}</p>
                        </div>
                        <p className="text-sm">{formatPrice(item.price * item.quantity)}</p>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        {/* Quantity stepper */}
                        <div className="flex items-center border border-line">
                          <button
                            type="button"
                            onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.title}`}
                            className="flex h-8 w-8 items-center justify-center disabled:opacity-30"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-8 text-center text-sm" aria-live="polite">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                            disabled={item.quantity >= limit}
                            aria-label={`Increase quantity of ${item.title}`}
                            className="flex h-8 w-8 items-center justify-center disabled:opacity-30"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          className="text-xs text-muted underline underline-offset-4 hover:text-ink"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Footer */}
            <div className="border-t border-line px-6 py-5">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">Shipping and any discounts calculated at checkout.</p>
              <Link
                href="/checkout"
                onClick={close}
                className="mt-4 block w-full bg-accent py-4 text-center text-sm text-white transition-opacity hover:opacity-90"
              >
                Checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}