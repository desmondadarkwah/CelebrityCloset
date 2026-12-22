import { Types } from 'mongoose';
import { Order, OrderStatus, IOrder } from '../orders/order.model';
import { sendEmail } from './email.service';
import {
  orderConfirmed,
  orderShipped,
  orderOutForDelivery,
  orderDelivered,
  returnRequested,
  orderRefunded,
} from './templates';

// Which email goes with which status (statuses not listed send nothing)
const TEMPLATES: Partial<Record<OrderStatus, (order: IOrder) => { subject: string; html: string; text: string }>> = {
  paid: orderConfirmed,
  shipped: orderShipped,
  out_for_delivery: orderOutForDelivery,
  delivered: orderDelivered,
  return_requested: returnRequested,
  refunded: orderRefunded,
};

// Email the customer about the order's CURRENT status. Never throws
export async function notifyOrderStatus(orderId: Types.ObjectId | string): Promise<void> {
  try {
    const order = await Order.findById(orderId).lean();
    if (!order) return;

    const template = TEMPLATES[order.status];
    if (!template) return;

    await sendEmail({ to: order.email, ...template(order) });
  } catch (err) {
    console.error('Order notification failed:', err);
  }
}