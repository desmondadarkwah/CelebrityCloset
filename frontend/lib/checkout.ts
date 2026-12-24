import type { CheckoutRequest, CheckoutResponse, DiscountPreview, OrderConfirmation } from '@/types/checkout';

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

// Runs in the browser: checks a discount code against the bag (real prices come from the server)
export async function previewDiscount(body: {
  code: string;
  email?: string;
  items: { variantId: string; quantity: number }[];
}): Promise<DiscountPreview> {
  const res = await fetch(`${PUBLIC_API_URL}/discounts/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(json?.message ?? 'This code could not be applied.');
  }

  return json.data as DiscountPreview;
}

// Runs in the browser: loads the order for the "thank you" page
export async function getOrderConfirmation(
  orderId: string,
  paymentIntentId: string
): Promise<OrderConfirmation> {
  const res = await fetch(
    `${PUBLIC_API_URL}/checkout/confirmation/${encodeURIComponent(orderId)}?payment_intent=${encodeURIComponent(paymentIntentId)}`,
    { cache: 'no-store' }
  );

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(json?.message ?? 'We could not load your order.');
  }

  return json.data as OrderConfirmation;
}