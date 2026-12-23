'use client';

import { useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { createReview } from '@/lib/reviews';
import type { ReviewableItem } from '@/types/review';

const inputClass =
  'w-full border border-line bg-surface px-4 py-3 text-sm outline-none transition-colors focus:border-ink';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

type Props = { item: ReviewableItem; onDone: () => void; onCancel: () => void };

export function WriteReviewForm({ item, onDone, onCancel }: Props) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shown = hover || rating;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!rating) return setError('Choose a star rating.');
    if (body.trim().length < 10) return setError('Please write at least a sentence (10+ characters).');

    setSubmitting(true);
    try {
      await createReview({
        orderNumber: item.orderNumber,
        productId: item.productId,
        rating,
        title: title.trim() || undefined,
        body: body.trim(),
      });
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4 border-t border-line pt-4">
      {/* Star picker */}
      <div>
        <p className="mb-2 text-xs text-muted">Your rating</p>
        <div className="flex items-center gap-3">
          <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                aria-pressed={rating === n}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                className="p-0.5"
              >
                <Star
                  size={24}
                  strokeWidth={1.5}
                  fill="currentColor"
                  className={n <= shown ? 'text-ink' : 'text-line'}
                />
              </button>
            ))}
          </div>
          <span className="text-sm text-muted">{LABELS[shown]}</span>
        </div>
      </div>

      <div>
        <label htmlFor={`title-${item.productId}`} className="mb-1.5 block text-xs text-muted">
          Headline (optional)
        </label>
        <input
          id={`title-${item.productId}`}
          maxLength={100}
          placeholder="e.g. Perfect fit"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor={`body-${item.productId}`} className="mb-1.5 block text-xs text-muted">
          Your review
        </label>
        <textarea
          id={`body-${item.productId}`}
          required
          rows={4}
          maxLength={2000}
          placeholder="How was the fit, quality and delivery?"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className={inputClass}
        />
        <p className="mt-1 text-right text-xs text-muted">{body.length}/2000</p>
      </div>

      {error && (
        <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="bg-accent px-6 py-3 text-sm text-white transition-opacity disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit review'}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-3 text-sm text-muted hover:text-ink">
          Cancel
        </button>
      </div>

      <p className="text-xs text-muted">
        Your review will show your first name and last initial only, with a "Verified buyer" badge.
      </p>
    </form>
  );
}