'use client';

import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { getProductReviews } from '@/lib/reviews';
import type { Review, ReviewSummary } from '@/types/review';
import { StarRating } from './StarRating';

const PAGE_SIZE = 5;
const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export function ProductReviews({ productId }: { productId: string }) {
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (nextPage: number) => {
      setLoading(true);
      try {
        const data = await getProductReviews(productId, nextPage, PAGE_SIZE);
        setSummary(data.summary);
        setReviews((prev) => (nextPage === 1 ? data.reviews : [...prev, ...data.reviews]));
        setPage(nextPage);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [productId]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  return (
    <section id="reviews" className="mt-20 scroll-mt-24 border-t border-line pt-12">
      <h2 className="font-display text-3xl md:text-4xl">Reviews</h2>

      {error && <p className="mt-4 text-sm text-sale">{error}</p>}

      {!summary && !error && <div className="mt-6 h-32 animate-pulse bg-line" />}

      {summary && summary.count === 0 && (
        <p className="mt-4 max-w-md text-sm text-muted">
          No reviews yet. Reviews on Celebrity Closet come only from verified buyers after their order arrives.
        </p>
      )}

      {summary && summary.count > 0 && (
        <div className="mt-8 grid gap-12 md:grid-cols-[260px_1fr]">
          {/* Summary + rating bars */}
          <div>
            <p className="font-display text-6xl leading-none">{summary.average.toFixed(1)}</p>
            <div className="mt-3">
              <StarRating rating={summary.average} size={18} />
            </div>
            <p className="mt-2 text-sm text-muted">
              Based on {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
            </p>

            <ul className="mt-6 space-y-2">
              {[5, 4, 3, 2, 1].map((stars) => {
                const n = summary.breakdown[stars] ?? 0;
                const pct = summary.count ? (n / summary.count) * 100 : 0;
                return (
                  <li key={stars} className="flex items-center gap-3 text-xs text-muted">
                    <span className="w-3">{stars}</span>
                    <span className="h-1.5 flex-1 bg-line">
                      <span className="block h-full bg-ink" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="w-6 text-right">{n}</span>
                  </li>
                );
              })}
            </ul>

            <p className="mt-6 text-xs text-muted">
              Only customers whose order was delivered can leave a review.
            </p>
          </div>

          {/* The reviews */}
          <div>
            <ul>
              {reviews.map((r) => (
                <li key={r._id} className="border-b border-line py-6 first:pt-0">
                  <StarRating rating={r.rating} />
                  {r.title && <p className="mt-2 font-medium">{r.title}</p>}
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{r.body}</p>

                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="text-ink">{r.authorName}</span>
                    <span className="inline-flex items-center gap-1">
                      <BadgeCheck size={14} strokeWidth={1.5} /> Verified buyer
                    </span>
                    <span>Bought: {r.optionLabel}</span>
                    <span>{dateFmt.format(new Date(r.createdAt))}</span>
                  </p>

                  {r.reply && (
                    <div className="mt-4 border-l-2 border-ink bg-surface px-4 py-3 text-sm">
                      <p className="text-xs uppercase tracking-[0.15em] text-muted">Reply from Celebrity Closet</p>
                      <p className="mt-1 whitespace-pre-line">{r.reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {page < totalPages && (
              <button
                type="button"
                onClick={() => load(page + 1)}
                disabled={loading}
                className="mt-6 border border-ink px-6 py-3 text-sm transition-colors hover:bg-ink hover:text-paper disabled:opacity-50"
              >
                {loading ? 'Loading…' : 'Show more reviews'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}