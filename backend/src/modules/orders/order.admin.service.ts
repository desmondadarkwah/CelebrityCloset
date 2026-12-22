import mongoose from 'mongoose';
import { Order } from './order.model';
import { User } from '../users/user.model';
import { Variant } from '../products/variant.model';
import { InventoryLog } from '../inventory/inventoryLog.model';
import { refreshProductSummary } from '../products/product.service';
import { notifyOrderStatus } from '../email/notifications';
import { stripe } from '../../config/stripe';
import { AppError } from '../../utils/AppError';
import { canAdminMove, STATUS_LABELS, CANCELLABLE, REFUNDABLE } from './orderStatus';
import { ListOrdersQuery, UpdateStatusInput, CancelOrderInput } from './order.admin.validation';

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

  // Only update if the status is STILL what we just read (two admins clicking at once)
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

  // Email the customer (a rejected return going back to "delivered" doesn't need a new email)
  if (from !== 'return_requested') {
    void notifyOrderStatus(orderId);
  }

  return updated;
}

// Cancel a paid order before it ships: stock goes back, then the money is refunded
export async function cancelOrder(orderId: string, { reason }: CancelOrderInput, actorId: string) {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findOneAndUpdate(
        { _id: orderId, status: { $in: CANCELLABLE } },
        {
          status: 'cancelled',
          $push: { statusHistory: { status: 'cancelled', at: new Date(), note: reason } },
        },
        { session }
      );

      if (!order) {
        const exists = await Order.exists({ _id: orderId }).session(session);
        throw exists
          ? new AppError("Only orders that haven't shipped yet can be cancelled", 400)
          : new AppError('Order not found', 404);
      }

      // Put every item back on sale, with an audit entry
      for (const item of order.items) {
        const variant = await Variant.findByIdAndUpdate(
          item.variant,
          { $inc: { stock: item.quantity } },
          { session, returnDocument: 'after' }
        );
        if (!variant) continue; // variant was deleted: nothing to restock

        await InventoryLog.create(
          [{
            variant: item.variant,
            product: item.product,
            change: item.quantity,
            reason: 'cancellation',
            note: order.orderNumber,
            actor: actorId,
            resultingStock: variant.stock,
          }],
          { session }
        );
      }

      for (const productId of new Set(order.items.map((i) => String(i.product)))) {
        await refreshProductSummary(productId, session);
      }
    });
  } finally {
    await session.endSession();
  }

  // Stock is back. Now return the money (if this fails, the owner can retry with "refund")
  return refundOrder(orderId);
}

// Refund a cancelled or returned order in full. Safe to call again if it failed before
export async function refundOrder(orderId: string) {
  const order = await Order.findById(orderId).lean();
  if (!order) throw new AppError('Order not found', 404);

  if (!REFUNDABLE.includes(order.status)) {
    throw new AppError(`Orders that are "${STATUS_LABELS[order.status]}" can't be refunded`, 400);
  }

  // Never refund an order that was never paid (e.g. an expired checkout)
  const wasPaid = order.statusHistory.some((h) => h.status === 'paid');
  if (!wasPaid || !order.stripePaymentIntentId) {
    throw new AppError('This order was never paid, so there is nothing to refund', 400);
  }

  try {
    await stripe.refunds.create(
      { payment_intent: order.stripePaymentIntentId },
      { idempotencyKey: `refund-${order._id}` } // a retry can never refund twice
    );
  } catch (err) {
    console.error(`Refund failed for ${order.orderNumber}:`, err);
    throw new AppError('The refund could not be processed by Stripe. Please try again.', 502);
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: order.status },
    {
      status: 'refunded',
      $push: { statusHistory: { status: 'refunded', at: new Date(), note: `Refunded ${order.total} pence in full` } },
    },
    { returnDocument: 'after' }
  ).lean();

  if (updated) {
    void notifyOrderStatus(orderId); // "Refund" email
  }

  return updated ?? order;
}