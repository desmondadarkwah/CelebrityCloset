import type { OrderStatus } from '@/types/admin';

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment',
  paid: 'Paid: to prepare',
  processing: 'Preparing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  return_requested: 'Return requested',
  returned: 'Return received',
  refunded: 'Refunded',
};

// Colour = how urgently the owner needs to act
const STYLES: Record<OrderStatus, string> = {
  paid: 'bg-accent text-white', // needs action now
  return_requested: 'bg-sale text-white', // needs action now
  processing: 'border border-ink text-ink',
  shipped: 'border border-line text-ink',
  out_for_delivery: 'border border-line text-ink',
  delivered: 'bg-line text-ink',
  returned: 'border border-sale text-sale',
  refunded: 'bg-line text-muted',
  cancelled: 'bg-line text-muted',
  pending_payment: 'bg-line text-muted',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block whitespace-nowrap px-2 py-0.5 text-xs ${STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}