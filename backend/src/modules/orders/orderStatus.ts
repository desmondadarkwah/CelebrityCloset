import { OrderStatus } from './order.model';

// Every allowed move. Anything not listed here is blocked
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  delivered: ['return_requested'],
  return_requested: ['returned', 'delivered'], // 'delivered' = return rejected
  returned: ['refunded'],
  cancelled: ['refunded'], // a paid order that was cancelled still needs its refund
  refunded: [],
};

// Moves the ADMIN can make with a simple status button.
// "paid" only comes from Stripe. Cancel, refund and receiving a return have their own actions,
// because they also move stock and money
export const ADMIN_STATUS_MOVES: Partial<Record<OrderStatus, OrderStatus[]>> = {
  paid: ['processing'],
  processing: ['shipped'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  return_requested: ['delivered'], // reject the return
};

// Statuses from which the owner may cancel (before it ships)
export const CANCELLABLE: OrderStatus[] = ['paid', 'processing'];

// Statuses from which the owner may issue a refund
export const REFUNDABLE: OrderStatus[] = ['cancelled', 'returned'];

// UK Consumer Contracts Regulations: 14 days to cancel after delivery
export const RETURN_WINDOW_DAYS = 14;

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function canAdminMove(from: OrderStatus, to: OrderStatus): boolean {
  return ADMIN_STATUS_MOVES[from]?.includes(to) ?? false;
}

// What customers see: friendly words, not database codes
export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment',
  paid: 'Order confirmed',
  processing: 'Preparing your order',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  return_requested: 'Return requested',
  returned: 'Return received',
  refunded: 'Refunded',
};

// The normal journey, used to draw the tracking timeline
export const TRACKING_STEPS: OrderStatus[] = [
  'paid',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
];