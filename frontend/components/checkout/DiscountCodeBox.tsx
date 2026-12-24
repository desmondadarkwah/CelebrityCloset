'use client';

import { useState, type FormEvent } from 'react';
import { Tag, X } from 'lucide-react';

type Props = {
  applied: { code: string } | null;
  locked?: boolean; // on the payment step the code can't be changed here
  onApply: (code: string) => Promise<string | null>; // returns an error message, or null if it worked
  onRemove: () => void;
};

export function DiscountCodeBox({ applied, locked = false, onApply, onRemove }: Props) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError(null);
    const message = await onApply(code.trim());
    setBusy(false);
    if (message) {
      setError(message);
    } else {
      setCode('');
      setOpen(false);
    }
  };

  // A code is applied
  if (applied) {
    return (
      <div className="flex items-center justify-between border-t border-line py-4 text-sm">
        <span className="inline-flex items-center gap-2">
          <Tag size={14} strokeWidth={1.5} />
          <strong className="font-medium">{applied.code}</strong> applied
        </span>
        {locked ? (
          <span className="text-xs text-muted">Go back to change</span>
        ) : (
          <button type="button" onClick={onRemove} aria-label={`Remove code ${applied.code}`} className="flex items-center gap-1 text-xs text-muted hover:text-ink">
            <X size={14} /> Remove
          </button>
        )}
      </div>
    );
  }

  if (locked) return null;

  // No code yet
  return (
    <div className="border-t border-line py-4 text-sm">
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 text-muted underline underline-offset-4 hover:text-ink">
          <Tag size={14} strokeWidth={1.5} /> Add a discount code
        </button>
      ) : (
        <form onSubmit={handleSubmit}>
          <label htmlFor="discount-code" className="sr-only">
            Discount code
          </label>
          <div className="flex gap-2">
            <input
              id="discount-code"
              autoFocus
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError(null);
              }}
              placeholder="Discount code"
              maxLength={30}
              autoComplete="off"
              className="min-w-0 flex-1 border border-line bg-paper px-3 py-2.5 text-sm uppercase outline-none focus:border-ink"
            />
            <button type="submit" disabled={busy || !code.trim()} className="border border-ink px-4 text-sm transition-colors hover:bg-ink hover:text-paper disabled:opacity-40">
              {busy ? 'Checking…' : 'Apply'}
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-xs text-sale">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}