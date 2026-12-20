import mongoose, { ClientSession, Types } from 'mongoose';
import { Variant } from '../products/variant.model';
import { Order } from './order.model';
import { refreshProductSummary } from '../products/product.service';
import { AppError } from '../../utils/AppError';
import { stripe } from '../../config/stripe';

export const RESERVATION_MINUTES = 15;

// Reserve stock for one item, but only if enough is truly available
export async function reserveVariant(
  variantId: Types.ObjectId | string,
  quantity: number,
  title: string,
  session: ClientSession
) {
  const result = await Variant.updateOne(
    {
      _id: variantId,
      isActive: true,
      $expr: { $gte: [{ $subtract: ['$stock', '$reserved'] }, quantity] },
    },
    { $inc: { reserved: quantity } },
    { session }
  );

  if (result.modifiedCount === 0) {
    throw new AppError(`Sorry, "${title}" just sold out or doesn't have enough stock left.`, 409);
  }
}

// Give the held stock back and cancel the unpaid order
export async function releaseOrderReservation(orderId: Types.ObjectId | string, note: string) {
  const session = await mongoose.startSession();
  let paymentIntentId: string | undefined;

  try {
    await session.withTransaction(async () => {
      // Claim the order atomically: only ONE process can release it, even if two try at once
      const order = await Order.findOneAndUpdate(
        { _id: orderId, status: 'pending_payment' },
        {
          status: 'cancelled',
          $unset: { reservedUntil: 1 },
          $push: { statusHistory: { status: 'cancelled', at: new Date(), note } },
        },
        { session }
      );
      if (!order) return; // already paid or already released

      paymentIntentId = order.stripePaymentIntentId;

      for (const item of order.items) {
        await Variant.updateOne(
          { _id: item.variant, reserved: { $gte: item.quantity } },
          { $inc: { reserved: -item.quantity } },
          { session }
        );
      }

      const productIds = [...new Set(order.items.map((i) => String(i.product)))];
      for (const id of productIds) {
        await refreshProductSummary(id, session);
      }
    });
  } finally {
    await session.endSession();
  }

  // Stop Stripe accepting a payment for a cancelled order
  if (paymentIntentId) {
    await stripe.paymentIntents.cancel(paymentIntentId).catch(() => {
      /* already cancelled or completed: nothing to do */
    });
  }
}

// Release every hold whose 15 minutes have passed
export async function releaseExpiredReservations() {
  const expired = await Order.find({
    status: 'pending_payment',
    reservedUntil: { $lt: new Date() },
  })
    .select('_id')
    .limit(50)
    .lean();

  for (const order of expired) {
    await releaseOrderReservation(order._id, 'Payment not completed within 15 minutes');
  }

  return expired.length;
}