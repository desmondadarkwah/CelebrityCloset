import mongoose from 'mongoose';
import { Order } from './order.model';
import { Variant } from '../products/variant.model';
import { InventoryLog } from '../inventory/inventoryLog.model';
import { refreshProductSummary } from '../products/product.service';
import { notifyOrderStatus } from '../email/notifications';
import { refundOrder } from './order.admin.service';
import { AppError } from '../../utils/AppError';
import { RETURN_WINDOW_DAYS } from './orderStatus';

export const RETURN_REASONS = [
  'wrong_size',
  'not_as_described',
  'damaged',
  'changed_mind',
  'other',
] as const;

const REASON_LABELS: Record<(typeof RETURN_REASONS)[number], string> = {
  wrong_size: "Doesn't fit",
  not_as_described: 'Not as described',
  damaged: 'Arrived damaged',
  changed_mind: 'Changed my mind',
  other: 'Other',
};

type ReturnRequest = {
  reason: (typeof RETURN_REASONS)[number];
  details?: string;
};

// CUSTOMER: ask to return a delivered order (needs order number + email, like tracking)
export async function requestReturn(orderNumber: string, email: string, { reason, details }: ReturnRequest) {
  const order = await Order.findOne({
    orderNumber: orderNumber.toUpperCase(),
    email: email.toLowerCase(),
  }).lean();

  if (!order || order.status === 'pending_payment') {
    throw new AppError("We couldn't find an order with those details. Check your order number and email.", 404);
  }
  if (order.status === 'return_requested' || order.status === 'returned' || order.status === 'refunded') {
    throw new AppError('A return has already been requested for this order.', 400);
  }
  if (order.status !== 'delivered') {
    throw new AppError('Returns can be requested once your order has been delivered.', 400);
  }

  // The 14 days start from the most recent "delivered" entry
  const deliveredAt = [...order.statusHistory].reverse().find((h) => h.status === 'delivered')?.at;
  const windowMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  if (!deliveredAt || Date.now() - new Date(deliveredAt).getTime() > windowMs) {
    throw new AppError(`The ${RETURN_WINDOW_DAYS}-day return window for this order has closed.`, 400);
  }

  const note = `Customer reason: ${REASON_LABELS[reason]}${details ? `. "${details}"` : ''}`;

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: 'delivered' },
    {
      status: 'return_requested',
      $push: { statusHistory: { status: 'return_requested', at: new Date(), note } },
    },
    { returnDocument: 'after' }
  ).lean();

  if (!updated) throw new AppError('This order was just updated. Please refresh and try again.', 409);

  void notifyOrderStatus(order._id); // "Return request received" email
  return { orderNumber: updated.orderNumber, status: updated.status };
}

// ADMIN: the parcel has arrived back. Optionally restock, then refund
export async function receiveReturn(orderId: string, restock: boolean, actorId: string) {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findOneAndUpdate(
        { _id: orderId, status: 'return_requested' },
        {
          status: 'returned',
          $push: {
            statusHistory: {
              status: 'returned',
              at: new Date(),
              note: restock ? 'Item received and put back on sale' : 'Item received, not restocked',
            },
          },
        },
        { session }
      );

      if (!order) {
        const exists = await Order.exists({ _id: orderId }).session(session);
        throw exists
          ? new AppError('Only orders with a return request can be received', 400)
          : new AppError('Order not found', 404);
      }

      if (restock) {
        for (const item of order.items) {
          const variant = await Variant.findByIdAndUpdate(
            item.variant,
            { $inc: { stock: item.quantity } },
            { session, returnDocument: 'after' }
          );
          if (!variant) continue;

          await InventoryLog.create(
            [{
              variant: item.variant,
              product: item.product,
              change: item.quantity,
              reason: 'return',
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
      }
    });
  } finally {
    await session.endSession();
  }

  // Return received. Now refund the customer (sends the refund email)
  return refundOrder(orderId);
}