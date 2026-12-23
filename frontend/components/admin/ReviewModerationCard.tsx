'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { StarRating } from '@/components/product/StarRating';
import { moderateReview, type AdminReview, type ReviewStatus } from '@/lib/admin-reviews';

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

type Props = {
  review: AdminReview;
  onChanged: (updated: AdminReview) => void; // the parent removes it if it moved tab
};

export function ReviewModerationCard({ review, onChanged }: Props) {
  const [reply, setReply] = useState(review.reply ?? '');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const act = async (label: string, status: ReviewStatus) => {
    setBusy(label);
    setError(null);
    setSaved(false);
    try {
      const updated = await moderateReview(review._id, { status, reply: reply.trim() });
      onChanged(updated);
      if (status === review.status) setSaved(true); // "Save reply" stays on the same tab
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const image = review.product?.images?.[0]?.url;
  const replyChanged = reply.trim() !== (review.reply ?? '');

  return (
    <li className="border border-line bg-surface p-5">
      {/* Product */}
      <div className="flex items-center gap-3">
        <div className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden bg-paper">
          {image && <Image src={image} alt="" fill sizes="40px" className="object-cover" />}
        </div>
        <div className="min-w-0 text-sm">
          {review.product ? (
            <Link href={`/products/${review.product.slug}`} target="_blank" className="font-medium hover:underline">
              {review.product.title}
            </Link>
          ) : (
            <span className="text-muted">Product deleted</span>
          )}
          <p className="text-xs text-muted">
            {review.authorName} · bought {review.optionLabel} · {dateFmt.format(new Date(review.createdAt))}
          </p>
        </div>
      </div>

      {/* The review */}
      <div className="mt-4">
        <StarRating rating={review.rating} />
        {review.title && <p className="mt-2 font-medium">{review.title}</p>}
        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{review.body}</p>
      </div>

      {/* Public reply */}
      <div className="mt-4">
        <label htmlFor={`reply-${review._id}`} className="mb-1.5 block text-xs text-muted">
          Public reply (optional, shown under the review)
        </label>
        <textarea
          id={`reply-${review._id}`}
          rows={2}
          maxLength={1000}
          value={reply}
          onChange={(e) => {
            setReply(e.target.value);
            setSaved(false);
          }}
          placeholder="e.g. Thank you! Enjoy them."
          className="w-full border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
        />
      </div>

      {error && <p className="mt-3 text-sm text-sale">{error}</p>}
      {saved && <p className="mt-3 text-sm text-muted">Reply saved.</p>}

      {/* Actions depend on the tab */}
      <div className="mt-4 flex flex-wrap gap-2">
        {review.status !== 'approved' && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => act('approve', 'approved')}
            className="bg-accent px-5 py-2 text-sm text-white disabled:opacity-50"
          >
            {busy === 'approve' ? 'Approving…' : 'Approve'}
          </button>
        )}

        {review.status === 'approved' && (
          <button
            type="button"
            disabled={!!busy || !replyChanged}
            onClick={() => act('save', 'approved')}
            className="bg-accent px-5 py-2 text-sm text-white disabled:opacity-50"
          >
            {busy === 'save' ? 'Saving…' : 'Save reply'}
          </button>
        )}

        {review.status !== 'rejected' && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => act('reject', 'rejected')}
            className="border border-line px-5 py-2 text-sm hover:border-sale hover:text-sale disabled:opacity-50"
          >
            {busy === 'reject' ? 'Working…' : review.status === 'approved' ? 'Hide' : 'Reject'}
          </button>
        )}
      </div>
    </li>
  );
}