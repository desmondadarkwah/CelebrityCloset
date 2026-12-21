import type { CheckoutRequest, CheckoutResponse } from '@/types/checkout';

const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

// Runs in the browser: starts checkout and returns the Stripe client secret
export async function startCheckout(body: CheckoutRequest): Promise<CheckoutResponse> {
  const res = await fetch(`${PUBLIC_API_URL}/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // send the login cookie if the customer is signed in
    body: JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(json?.message ?? 'Something went wrong. Please try again.');
  }

  return json.data as CheckoutResponse;
}