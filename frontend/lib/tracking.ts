import type { TrackingInfo } from '@/types/tracking';

const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

// Runs in the browser: looks up an order by number + email
export async function trackOrder(orderNumber: string, email: string): Promise<TrackingInfo> {
  const params = new URLSearchParams({ order: orderNumber.trim(), email: email.trim() });
  const res = await fetch(`${PUBLIC_API_URL}/orders/track?${params}`, { cache: 'no-store' });
  const json = await res.json().catch(() => null);

  if (!res.ok) {
    // Show the friendly part of validation messages ("order: Order numbers look like…")
    const message: string = json?.message ?? 'Something went wrong. Please try again.';
    throw new Error(message.replace(/^\w+: /, ''));
  }

  return json.data as TrackingInfo;
}