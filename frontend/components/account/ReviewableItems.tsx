'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { getReviewableItems } from '@/lib/reviews';
import type { ReviewableItem } from '@/types/review';
import { WriteReviewForm } from './WriteReviewForm';

const keyOf = (i: ReviewableItem) => `${i.orderNumber}-${i.productId}`;

// "Waiting for your review" on the account page. Hidden when there's nothing to review
export function ReviewableItems() {
  const [items, setItems] = useState<ReviewableItem[] | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [thanks, setThanks] = useState(false);

  useEffect(() => {
    getReviewableItems()
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  const handleDone = (key: string) => {
    setItems((prev) => prev?.filter((i) => keyOf(i) !== key) ?? null);
    setOpenKey(null);
    setThanks(true);
  };

  if (!items || (items.length === 0 && !thanks)) return null;

  return (
    <section className="mt-12">
      <h2 className="text-xs uppercase tracking-[0.15em] text-muted">Waiting for your review</h2>

      {thanks && (
        <p className="mt-4 flex items-center gap-2 border border-line bg-surface px-4 py-3 text-sm">
          <CheckCircle2 size={16} strokeWidth={1.5} />
          Thanks! Your review will appear on the product page once it's approved.
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {items.map((item) => {
          const key = keyOf(item);
          const open = openKey === key;
          return (
            <li key={key} className="border border-line bg-surface p-4">
              <div className="flex items-center gap-4">
                <div className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden bg-paper">
                  {item.image && <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  {item.brand && <p className="text-xs uppercase tracking-[0.15em] text-muted">{item.brand}</p>}
                  <p className="truncate font-medium">{item.title}</p>
                  <p className="text-xs text-muted">
                    {item.optionLabel} · {item.orderNumber}
                  </p>
                </div>
                {!open && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenKey(key);
                      setThanks(false);
                    }}
                    className="shrink-0 border border-ink px-4 py-2 text-sm transition-colors hover:bg-ink hover:text-paper"
                  >
                    Write a review
                  </button>
                )}
              </div>

              {open && (
                <WriteReviewForm item={item} onDone={() => handleDone(key)} onCancel={() => setOpenKey(null)} />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}