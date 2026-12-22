import mongoose from 'mongoose';
import Stripe from 'stripe';
import { Order, IOrder } from './order.model';
import { Variant } from '../products/variant.model';
import { InventoryLog } from '../inventory/inventoryLog.model';
import { refreshProductSummary } from '../products/product.service';
import { notifyOrderStatus } from '../email/notifications';
import { stripe } from '../../config/stripe';

type OrderDoc = IOrder & { _id: mongoose.Types.ObjectId };

export async function handlePaymentSucceeded(intent: Stripe.PaymentIntent) {
  const orderId = intent.metadata.orderId;
  if (!orderId) return;

  const order = await Order.findById(orderId).lean();
  if (!order) {
    console.error(`Payment ${intent.id} succeeded but order ${orderId} was not found`);
    return;
  }

  // Security: the amount Stripe collected must match OUR total exactly
  if (intent.amount_received !== order.total || intent.currency !== 'gbp') {
    console.error(
      `⚠️ Amount mismatch on ${order.orderNumber}: paid ${intent.amount_received} ${intent.currency}, expected ${order.total} gbp. Needs manual review.`
    );
    return;
  }

  if (order.status === 'pending_payment') {
    await completeFromReservation(order);
  } else if (order.status === 'cancelled') {
    await completeLatePayment(order, intent.id);
  }
  // Any other status = already handled (duplicate event), so nothing to do
}

// Normal case: turn the held stock into a sale
async function completeFromReservation(order: OrderDoc) {
  const session = await mongoose.startSession();
  let completed = false;

  try {
    await session.withTransaction(async () => {
      completed = false;
      const claimed = await Order.findOneAndUpdate(
        { _id: order._id, status: 'pending_payment' },
        {
          status: 'paid',
          $unset: { reservedUntil: 1 },
          $push: { statusHistory: { status: 'paid', at: new Date() } },
        },
        { session }
      );
      if (!claimed) return; // another process already completed it

      for (const item of order.items) {
        const variant = await Variant.findOneAndUpdate(
          { _id: item.variant, stock: { $gte: item.quantity }, reserved: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity, reserved: -item.quantity } },
          { session, returnDocument: 'after' }
        );
        if (!variant) throw new Error(`Stock mismatch for ${item.title} on ${order.orderNumber}`);

        await InventoryLog.create(
          [{
            variant: item.variant,
            product: item.product,
            change: -item.quantity,
            reason: 'sale',
            note: order.orderNumber,
            resultingStock: variant.stock,
          }],
          { session }
        );
      }

      for (const productId of new Set(order.items.map((i) => String(i.product)))) {
        await refreshProductSummary(productId, session);
      }
      completed = true;
    });
  } finally {
    await session.endSession();
  }

  if (completed) {
    console.log(`✅ ${order.orderNumber} paid`);
    void notifyOrderStatus(order._id); // "Order confirmed" email
  }
}

// Rare case: paid after the hold expired. Sell if stock remains, otherwise refund
async function completeLatePayment(order: OrderDoc, paymentIntentId: string) {
  const session = await mongoose.startSession();
  let sold = false;

  try {
    await session.withTransaction(async () => {
      sold = false;
      for (const item of order.items) {
        const variant = await Variant.findOneAndUpdate(
          {
            _id: item.variant,
            isActive: true,
            $expr: { $gte: [{ $subtract: ['$stock', '$reserved'] }, item.quantity] },
          },
          { $inc: { stock: -item.quantity } },
          { session, returnDocument: 'after' }
        );
        if (!variant) throw new Error('SOLD_OUT');

        await InventoryLog.create(
          [{
            variant: item.variant,
            product: item.product,
            change: -item.quantity,
            reason: 'sale',
            note: `${order.orderNumber} (late payment)`,
            resultingStock: variant.stock,
          }],
          { session }
        );
      }

      await Order.updateOne(
        { _id: order._id, status: 'cancelled' },
        {
          status: 'paid',
          $push: {
            statusHistory: { status: 'paid', at: new Date(), note: 'Payment completed after the hold expired' },
          },
        },
        { session }
      );

      for (const productId of new Set(order.items.map((i) => String(i.product)))) {
        await refreshProductSummary(productId, session);
      }
      sold = true;
    });
  } catch {
    sold = false;
  } finally {
    await session.endSession();
  }

  if (sold) {
    console.log(`✅ ${order.orderNumber} paid (after hold expired)`);
    void notifyOrderStatus(order._id); // "Order confirmed" email
    return;
  }

  // Items sold out in the meantime: refund automatically, never keep money for goods we can't send
  await stripe.refunds.create(
    { payment_intent: paymentIntentId },
    { idempotencyKey: `refund-late-${order._id}` }
  );
  await Order.updateOne(
    { _id: order._id },
    {
      status: 'refunded',
      $push: {
        statusHistory: {
          status: 'refunded',
          at: new Date(),
          note: 'Items sold out before payment completed. Refunded automatically.',
        },
      },
    }
  );
  console.log(`↩️ ${order.orderNumber} refunded automatically (sold out before late payment)`);
  void notifyOrderStatus(order._id); // "Refund" email
}