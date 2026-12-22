import { Order } from './order.model';
import { AppError } from '../../utils/AppError';
import { STATUS_LABELS, TRACKING_STEPS, RETURN_WINDOW_DAYS } from './orderStatus';

// Link straight to the carrier's own tracking page
function carrierTrackingUrl(carrier?: string, trackingNumber?: string): string | null {
  if (!carrier || !trackingNumber) return null;
  const tn = encodeURIComponent(trackingNumber);
  const name = carrier.toLowerCase();

  if (name.includes('royal mail')) return `https://www.royalmail.com/track-your-item#/tracking-results/${tn}`;
  if (name.includes('dpd')) return `https://track.dpd.co.uk/parcels/${tn}`;
  if (name.includes('dhl')) return `https://www.dhl.com/gb-en/home/tracking/tracking-express.html?tracking-id=${tn}`;
  if (name.includes('evri')) return `https://www.evri.com/track/parcel/${tn}/details`;
  return null; // unknown carrier: we still show the tracking number
}

export async function getTracking(orderNumber: string, email: string) {
  const order = await Order.findOne({
    orderNumber: orderNumber.toUpperCase(),
    email: email.toLowerCase(),
  }).lean();

  // Same message whether the order doesn't exist or the email is wrong
  if (!order || order.status === 'pending_payment') {
    throw new AppError("We couldn't find an order with those details. Check your order number and email.", 404);
  }

  const firstTime = (status: string) => order.statusHistory.find((h) => h.status === status)?.at ?? null;

  // The progress bar: paid → preparing → shipped → out for delivery → delivered
  const reachedIndex = Math.max(...TRACKING_STEPS.map((s, i) => (firstTime(s) ? i : -1)));
  const steps = TRACKING_STEPS.map((status, i) => ({
    status,
    label: STATUS_LABELS[status],
    done: i <= reachedIndex,
    current: i === reachedIndex,
    at: firstTime(status),
  }));

  // Returns: allowed for 14 days after the most recent delivery
  const deliveredAt = [...order.statusHistory].reverse().find((h) => h.status === 'delivered')?.at;
  const returnDeadline = deliveredAt
    ? new Date(new Date(deliveredAt).getTime() + RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000)
    : null;
  const canRequestReturn =
    order.status === 'delivered' && returnDeadline !== null && Date.now() <= returnDeadline.getTime();

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    statusLabel: STATUS_LABELS[order.status],
    placedAt: firstTime('paid'),
    // Off the normal path (cancelled, refunded, returns) is shown as a notice instead of the bar
    isException: ['cancelled', 'refunded', 'return_requested', 'returned'].includes(order.status),
    steps,
    // Full history, newest first. Internal notes are NOT included
    history: [...order.statusHistory]
      .filter((h) => h.status !== 'pending_payment')
      .reverse()
      .map((h) => ({ status: h.status, label: STATUS_LABELS[h.status], at: h.at })),
    canRequestReturn,
    returnDeadline: canRequestReturn ? returnDeadline : null,
    carrier: order.carrier ?? null,
    trackingNumber: order.trackingNumber ?? null,
    carrierUrl: carrierTrackingUrl(order.carrier, order.trackingNumber),
    shippingMethod: {
      name: order.shippingMethod.name,
      minDays: order.shippingMethod.minDays,
      maxDays: order.shippingMethod.maxDays,
    },
    destination: { city: order.shippingAddress.city, country: order.shippingAddress.country },
    items: order.items.map((i) => ({
      title: i.title,
      brand: i.brand,
      image: i.image,
      optionLabel: i.optionLabel,
      quantity: i.quantity,
    })),
    total: order.total,
  };
}