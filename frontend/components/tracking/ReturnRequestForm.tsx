'use client';

import { useState, type FormEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { requestReturn } from '@/lib/tracking';
import type { ReturnReason } from '@/types/tracking';

const REASONS: { value: ReturnReason; label: string }[] = [
  { value: 'wrong_size', label: "Doesn't fit" },
  { value: 'not_as_described', label: 'Not as described' },
  { value: 'damaged', label: 'Arrived damaged' },
  { value: 'changed_mind', label: 'Changed my mind' },
  { value: 'other', label: 'Other' },
];

const dateOnly = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });

type Props = {
  orderNumber: string;
  email: string;
  deadline: string | null;
  onSubmitted: () => void;
};

export function ReturnRequestForm({ orderNumber, email, deadline, onSubmitted }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReturnReason | ''>('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reason) return;
    setSubmitting(true);
    setError(null);
    try {
      await requestReturn({ order: orderNumber, email, reason, details: details.trim() || undefined });
      onSubmitted(); // reload the tracking info so the page shows "Return requested"
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border border-line bg-surface p-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <RotateCcw size={20} strokeWidth={1.5} />
          <div>
            <p className="font-medium">Not quite right?</p>
            <p className="text-muted">
              You can return this order{deadline ? ` until ${dateOnly.format(new Date(deadline))}` : ''}.
            </p>
          </div>
        </div>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="border border-ink px-4 py-2 transition-colors hover:bg-ink hover:text-paper"
          >
            Request a return
          </button>
        )}
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5 border-t border-line pt-6">
          <fieldset>
            <legend className="text-xs text-muted">Why are you returning it?</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {REASONS.map((r) => (
                <label
                  key={r.value}
                  className={`flex cursor-pointer items-center gap-3 border px-4 py-3 ${
                    reason === r.value ? 'border-ink' : 'border-line'
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                  />
                  {r.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="details" className="mb-1.5 block text-xs text-muted">
              Anything else we should know? (optional)
            </label>
            <textarea
              id="details"
              rows={3}
              maxLength={500}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-ink"
            />
          </div>

          <p className="text-xs text-muted">
            Items should be unworn, with tags attached and in their original packaging. We'll email you the
            return address, and refund you once the parcel arrives back with us.
          </p>

          {error && (
            <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sale">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={!reason || submitting}
              className="bg-accent px-6 py-3 text-white transition-opacity disabled:opacity-50"
            >
              {submitting ? 'Submitting…' : 'Submit return request'}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-3 text-muted underline underline-offset-4">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}