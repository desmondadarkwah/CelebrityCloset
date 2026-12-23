'use client';

import { useCallback, useEffect, useState } from 'react';
import { listAdminReviews, type AdminReview, type ReviewStatus } from '@/lib/admin-reviews';
import { ReviewModerationCard } from '@/components/admin/ReviewModerationCard';

const TABS: { status: ReviewStatus; label: string }[] = [
  { status: 'pending', label: 'Pending' },
  { status: 'approved', label: 'Approved' },
  { status: 'rejected', label: 'Rejected' },
];

export default function AdminReviewsPage() {
  const [tab, setTab] = useState<ReviewStatus>('pending');
  const [page, setPage] = useState(1);
  const [reviews, setReviews] = useState<AdminReview[] | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setReviews(null);
    setError(null);
    try {
      const { items, pagination } = await listAdminReviews(tab, page);
      setReviews(items);
      setTotal(pagination.total);
      setTotalPages(pagination.totalPages);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [tab, page]);

  useEffect(() => {
    load();
  }, [load]);

  // A review moved to another tab → take it off this list. Same tab → update it in place
  const handleChanged = (updated: AdminReview) => {
    setReviews((prev) => {
      if (!prev) return prev;
      if (updated.status !== tab) return prev.filter((r) => r._id !== updated._id);
      return prev.map((r) => (r._id === updated._id ? { ...r, ...updated, product: r.product } : r));
    });
    if (updated.status !== tab) setTotal((t) => Math.max(0, t - 1));
  };

  return (
    <div>
      <h1 className="font-display text-4xl">Reviews</h1>
      <p className="mt-1 text-sm text-muted">Only approved reviews appear on the shop. Star ratings update automatically.</p>

      {/* Tabs */}
      <div className="mt-6 flex gap-6 border-b border-line text-sm">
        {TABS.map((t) => (
          <button
            key={t.status}
            type="button"
            onClick={() => {
              setTab(t.status);
              setPage(1);
            }}
            className={`-mb-px border-b-2 pb-3 ${
              tab === t.status ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {t.label}
            {tab === t.status && reviews && <span className="ml-1.5 text-muted">({total})</span>}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 text-sm text-sale">{error}</p>}

      {reviews === null && !error && <div className="mt-6 h-40 animate-pulse bg-line" />}

      {reviews?.length === 0 && (
        <p className="mt-10 text-center text-sm text-muted">
          {tab === 'pending' ? 'All caught up. No reviews waiting.' : `No ${tab} reviews.`}
        </p>
      )}

      {reviews && reviews.length > 0 && (
        <ul className="mt-6 space-y-4">
          {reviews.map((r) => (
            <ReviewModerationCard key={r._id} review={r} onChanged={handleChanged} />
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="disabled:opacity-40">
            ← Previous
          </button>
          <span className="text-muted">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}