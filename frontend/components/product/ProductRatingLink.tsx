'use client';

import { useEffect, useState } from 'react';
import { getProductReviews } from '@/lib/reviews';
import type { ReviewSummary } from '@/types/review';
import { StarRating } from './StarRating';

// "★★★★★ 5.0 · 1 review" under the product title. Hidden until there's at least one review
export function ProductRatingLink({ productId }: { productId: string }) {
  const [summary, setSummary] = useState<ReviewSummary | null>(null);

  useEffect(() => {
    getProductReviews(productId, 1, 1)
      .then((d) => setSummary(d.summary))
      .catch(() => {
        /* stars are a nice-to-have: ignore errors */
      });
  }, [productId]);

  if (!summary || summary.count === 0) return null;

  return (
    <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
      <StarRating rating={summary.average} />
      <span>
        {summary.average.toFixed(1)} · {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
      </span>
    </a>
  );
}