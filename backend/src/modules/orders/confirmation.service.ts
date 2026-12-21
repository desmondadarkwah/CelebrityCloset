import { Order } from './order.model';
import { AppError } from '../../utils/AppError';

// Safe summary for the "thank you" page, only for whoever holds the payment ID
export async function getOrderConfirmation(orderId: string, paymentIntentId: string) {
  const order = await Order.findById(orderId).lean();

  // Same message whether the order doesn't exist or the payment ID is wrong
  if (!order || order.stripePaymentIntentId !== paymentIntentId) {
    throw new AppError('Order not found', 404);
  }

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    email: order.email,
    items: order.items.map((i) => ({
      title: i.title,
      brand: i.brand,
      image: i.image,
      optionLabel: i.optionLabel,
      unitPrice: i.unitPrice,
      quantity: i.quantity,
      lineTotal: i.lineTotal,
    })),
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    discount: order.discount,
    total: order.total,
    shippingMethod: {
      name: order.shippingMethod.name,
      minDays: order.shippingMethod.minDays,
      maxDays: order.shippingMethod.maxDays,
    },
    // Only what's needed to reassure the customer. No phone, no full address
    shippingAddress: {
      fullName: order.shippingAddress.fullName,
      city: order.shippingAddress.city,
      postcode: order.shippingAddress.postcode,
      country: order.shippingAddress.country,
    },
  };
}