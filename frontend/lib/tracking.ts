import type { TrackingInfo, ReturnReason } from '@/types/tracking';

const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

// Show the friendly part of validation messages ("order: Order numbers look like…")
function friendly(message: string | undefined, fallback: string): string {
  return (message ?? fallback).replace(/^\w+: /, '');
}

// Runs in the browser: looks up an order by number + email
export async function trackOrder(orderNumber: string, email: string): Promise<TrackingInfo> {
  const params = new URLSearchParams({ order: orderNumber.trim(), email: email.trim() });
  const res = await fetch(`${PUBLIC_API_URL}/orders/track?${params}`, { cache: 'no-store' });
  const json = await res.json().catch(() => null);

  if (!res.ok) throw new Error(friendly(json?.message, 'Something went wrong. Please try again.'));
  return json.data as TrackingInfo;
}

// Runs in the browser: asks to return a delivered order
export async function requestReturn(input: {
  order: string;
  email: string;
  reason: ReturnReason;
  details?: string;
}): Promise<void> {
  const res = await fetch(`${PUBLIC_API_URL}/orders/return`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => null);

  if (!res.ok) throw new Error(friendly(json?.message, 'We could not submit your return. Please try again.'));
}