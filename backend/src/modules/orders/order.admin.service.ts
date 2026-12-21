import { Order } from './order.model';
import { User } from '../users/user.model';
import { AppError } from '../../utils/AppError';
import { canAdminMove, STATUS_LABELS } from './orderStatus';
import { ListOrdersQuery, UpdateStatusInput } from './order.admin.validation';

export async function listOrders({ page, limit, status, q }: ListOrdersQuery) {
  const filter: Record<string, unknown> = {};

  // By default, hide checkouts that were never paid
  filter.status = status ?? { $ne: 'pending_payment' };

  if (q) {
    filter.$or = [{ orderNumber: q.toUpperCase() }, { email: q.toLowerCase() }];
  }

  const [items, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('orderNumber email status total items.quantity shippingAddress.fullName shippingAddress.country createdAt')
      .lean(),
    Order.countDocuments(filter),
  ]);

  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function getOrder(orderId: string) {
  const order = await Order.findById(orderId)
    .populate({ path: 'user', model: User, select: 'name email' })
    .lean();
  if (!order) throw new AppError('Order not found', 404);
  return order;
}

export async function updateOrderStatus(orderId: string, input: UpdateStatusInput) {
  const order = await Order.findById(orderId).lean();
  if (!order) throw new AppError('Order not found', 404);

  const from = order.status;
  const to = input.status;

  if (!canAdminMove(from, to)) {
    throw new AppError(`Can't move an order from "${STATUS_LABELS[from]}" to "${STATUS_LABELS[to]}"`, 400);
  }

  // Only update if the status is STILL what we just read.
  // If two admins click at the same time, the second gets a clear error instead of a mess
  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: from },
    {
      status: to,
      ...(to === 'shipped' && { carrier: input.carrier, trackingNumber: input.trackingNumber }),
      $push: { statusHistory: { status: to, at: new Date(), note: input.note } },
    },
    { returnDocument: 'after' }
  ).lean();

  if (!updated) {
    throw new AppError('This order was just updated by someone else. Please refresh and try again.', 409);
  }

  return updated;
}