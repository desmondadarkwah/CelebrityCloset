import { Order } from '../orders/order.model';
import { AppError } from '../../utils/AppError';
import { STATUS_LABELS } from '../orders/orderStatus';
import { getTracking } from '../orders/tracking.service';

// The signed-in customer's own orders (never anyone else's)
export async function listMyOrders(userId: string) {
  const orders = await Order.find({ user: userId, status: { $ne: 'pending_payment' } })
    .sort({ createdAt: -1 })
    .select('orderNumber status total createdAt items.title items.image items.quantity')
    .lean();

  return orders.map((o) => ({
    orderNumber: o.orderNumber,
    status: o.status,
    statusLabel: STATUS_LABELS[o.status],
    total: o.total,
    createdAt: (o as { createdAt?: Date }).createdAt,
    itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
    images: o.items.map((i) => i.image).filter(Boolean).slice(0, 3),
    firstItemTitle: o.items[0]?.title,
  }));
}

// One order with its full timeline. Reuses the tracking page's data
export async function getMyOrder(userId: string, orderNumber: string) {
  const order = await Order.findOne({ user: userId, orderNumber: orderNumber.toUpperCase() })
    .select('orderNumber email')
    .lean();
  if (!order) throw new AppError('Order not found', 404);

  const tracking = await getTracking(order.orderNumber, order.email);
  return { ...tracking, email: order.email }; // the return form needs the order's email
}

// Details from the customer's last order, to pre-fill checkout
export async function getCheckoutDetails(userId: string) {
  const last = await Order.findOne({ user: userId, status: { $ne: 'pending_payment' } })
    .sort({ createdAt: -1 })
    .select('email shippingAddress')
    .lean();

  return last ? { email: last.email, shippingAddress: last.shippingAddress } : null;
}