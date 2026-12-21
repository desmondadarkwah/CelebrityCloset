import { loadStripe, type Stripe } from '@stripe/stripe-js';

// Load Stripe once and reuse it, rather than once per render
let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe() {
  if (!stripePromise) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
  }
  return stripePromise;
}