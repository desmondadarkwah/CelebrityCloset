'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Lock } from 'lucide-react';
import { getStripe } from '@/lib/stripe';
import { formatPrice } from '@/lib/format';
import type { CheckoutResponse } from '@/types/checkout';

// Make Stripe's form match our design system
const appearance = {
  theme: 'flat' as const,
  variables: {
    colorPrimary: '#2f3a2f',
    colorBackground: '#ffffff',
    colorText: '#141414',
    colorDanger: '#a33a2b',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    borderRadius: '0px',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': { border: '1px solid #e5e2da', padding: '12px' },
    '.Input:focus': { border: '1px solid #141414', boxShadow: 'none' },
  },
};

function useCountdown(minutes: number) {
  const [deadline] = useState(() => Date.now() + minutes * 60 * 1000);
  const [remaining, setRemaining] = useState(minutes * 60 * 1000);

  useEffect(() => {
    const timer = setInterval(() => setRemaining(Math.max(0, deadline - Date.now())), 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);
  return { expired: remaining === 0, label: `${mins}:${String(secs).padStart(2, '0')}` };
}

function PaymentForm({ checkout, onBack }: { checkout: CheckoutResponse; onBack: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { expired, label } = useCountdown(checkout.reservedForMinutes);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || expired) return;

    setPaying(true);
    setError(null);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // Where Stripe sends the customer after paying (or after 3D Secure)
        return_url: `${window.location.origin}/checkout/success?order=${checkout.orderId}`,
      },
    });

    // We only get here if something went wrong. Success redirects away
    setError(error.message ?? 'Payment failed. Please try another card.');
    setPaying(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Payment</h2>
        <button type="button" onClick={onBack} className="text-xs text-muted underline underline-offset-4">
          Change details
        </button>
      </div>

      <p className={`border px-4 py-3 text-sm ${expired ? 'border-sale/30 bg-sale/5 text-sale' : 'border-line bg-surface'}`}>
        {expired
          ? 'Your reservation has expired. Please go back and start checkout again.'
          : <>Your items are reserved for <strong>{label}</strong></>}
      </p>

      <div className="border border-line bg-surface p-4">
        <PaymentElement options={{ layout: 'tabs' }} />
      </div>

      {error && (
        <p role="alert" className="border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!stripe || paying || expired}
        className="flex w-full items-center justify-center gap-2 bg-accent py-4 text-sm text-white transition-opacity disabled:opacity-50"
      >
        <Lock size={14} />
        {paying ? 'Processing…' : `Pay ${formatPrice(checkout.total)}`}
      </button>

      <p className="text-center text-xs text-muted">
        Payments are processed securely by Stripe. We never see or store your card details.
      </p>
    </form>
  );
}

export function PaymentStep({ checkout, onBack }: { checkout: CheckoutResponse; onBack: () => void }) {
  return (
    <Elements stripe={getStripe()} options={{ clientSecret: checkout.clientSecret, appearance }}>
      <PaymentForm checkout={checkout} onBack={onBack} />
    </Elements>
  );
}