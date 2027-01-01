import mongoose, { Types } from 'mongoose';
import { Country } from '../shipping/country.model';
import { ShippingZone, IShippingMethod } from '../shipping/shippingZone.model';
import { Variant, IVariantOptions } from '../products/variant.model';
import { Product } from '../products/product.model';
import { Brand } from '../brands/brand.model';
import { Category } from '../categories/category.model';
import { Order, IOrderItem } from '../orders/order.model';
import { nextOrderNumber } from '../orders/counter.model';
import {
  reserveVariant,
  releaseOrderReservation,
  RESERVATION_MINUTES,
} from '../orders/reservation.service';
import { refreshProductSummary } from '../products/product.service';
import { getRates } from '../currency/currency.service';
import { evaluateDiscount } from '../discounts/discount.service';
import { stripe } from '../../config/stripe';
import { AppError } from '../../utils/AppError';
import { CheckoutInput } from './checkout.validation';

const STRIPE_MINIMUM = 30; // Stripe won't take a GBP payment under 30p

// "9" with shoe sizes → "UK 9"; "M" → "M"; volume → "100ml"; nothing → "One size"
function labelFor(options: IVariantOptions | undefined, sizeSystem?: string): string {
  const o = options ?? {}; // one-size variants are saved with no options at all
  const converts = sizeSystem === 'shoe' || sizeSystem === 'clothing-numeric';
  const size = o.size ? (converts ? `UK ${o.size}` : o.size) : undefined;
  return [size, o.volume, o.colour].filter(Boolean).join(' · ') || 'One size';
}

export async function createCheckout(input: CheckoutInput, userId?: string) {
  // ---- 1. Where is it going, and how? ----
  const country = await Country.findOne({ code: input.shippingAddress.country, enabled: true })
    .populate<{ zone: { methods: IShippingMethod[] } }>({ path: 'zone', model: ShippingZone })
    .lean();
  if (!country) {
    throw new AppError("Sorry, we don't ship to this country yet.", 400);
  }

  const method = country.zone.methods.find((m) => m.code === input.shippingMethod);
  if (!method) {
    throw new AppError('Please choose a valid delivery option.', 400);
  }

  // ---- 2. Merge duplicate lines (same size added twice) ----
  const qtyByVariant = new Map<string, number>();
  for (const item of input.items) {
    const current = qtyByVariant.get(item.variantId) ?? 0;
    qtyByVariant.set(item.variantId, Math.min(10, current + item.quantity));
  }

  // ---- 3. Real prices and details, from OUR database ----
  const variants = await Variant.find({
    _id: { $in: [...qtyByVariant.keys()] },
    isActive: true,
  }).lean();

  if (variants.length !== qtyByVariant.size) {
    throw new AppError('Some items in your bag are no longer available. Please review your bag.', 409);
  }

  const products = await Product.find({
    _id: { $in: variants.map((v) => v.product) },
    status: 'published',
  })
    .populate<{ brand: { name: string } }>({ path: 'brand', model: Brand, select: 'name' })
    .populate<{ category: { sizeSystem: string } }>({
      path: 'category',
      model: Category,
      select: 'sizeSystem',
    })
    .lean();

  const productById = new Map(products.map((p) => [String(p._id), p]));

  const items: IOrderItem[] = variants.map((v) => {
    const product = productById.get(String(v.product));
    if (!product) {
      throw new AppError('Some items in your bag are no longer available.', 409);
    }
    if (product.blockedCountries.includes(country.code)) {
      throw new AppError(`Sorry, "${product.title}" can't be shipped to ${country.name}.`, 400);
    }

    const quantity = qtyByVariant.get(String(v._id))!;
    return {
      product: product._id,
      variant: v._id,
      title: product.title,
      brand: product.brand?.name ?? '',
      image: product.images[0]?.url,
      optionLabel: labelFor(v.options, product.category?.sizeSystem),
      unitPrice: v.price,
      quantity,
      lineTotal: v.price * quantity,
    };
  });

  // ---- 4. Totals: calculated here, never trusted from the browser ----
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);

  // Discount code (items only, never delivery)
  let discount = 0;
  let discountCode: string | undefined;
  if (input.discountCode) {
    const onSaleByVariant = new Map(
      variants.map((v) => [String(v._id), v.compareAtPrice != null && v.compareAtPrice > v.price])
    );
    const result = await evaluateDiscount(input.discountCode, {
      email: input.email,
      lines: items.map((i) => ({ lineTotal: i.lineTotal, onSale: onSaleByVariant.get(String(i.variant)) ?? false })),
    });
    discount = result.amount;
    discountCode = result.code;
  }

  // Free delivery is judged on what they actually pay for the items (after the discount)
  const itemsAfterDiscount = subtotal - discount;
  const shippingCost = method.freeOver != null && itemsAfterDiscount >= method.freeOver ? 0 : method.price;
  const total = itemsAfterDiscount + shippingCost;

  if (total < STRIPE_MINIMUM) {
    throw new AppError('The order total is too low to pay by card. Please add another item.', 400);
  }

  const { rates } = await getRates();
  const displayCurrency = rates[input.displayCurrency] ? input.displayCurrency : 'GBP';
  const displayRate = rates[displayCurrency] ?? 1;

  const orderNumber = await nextOrderNumber();

  // ---- 5. Hold the stock + create the order: all or nothing ----
  const session = await mongoose.startSession();
  let orderId!: Types.ObjectId;

  try {
    await session.withTransaction(async () => {
      for (const item of items) {
        await reserveVariant(item.variant, item.quantity, item.title, session);
      }

      const [order] = await Order.create(
        [
          {
            orderNumber,
            user: userId,
            email: input.email,
            items,
            subtotal,
            shippingCost,
            discount,
            discountCode,
            total,
            currency: 'GBP',
            displayCurrency,
            displayRate,
            shippingAddress: input.shippingAddress,
            shippingMethod: {
              code: method.code,
              name: method.name,
              price: shippingCost,
              minDays: method.minDays,
              maxDays: method.maxDays,
            },
            status: 'pending_payment',
            statusHistory: [{ status: 'pending_payment', at: new Date() }],
            reservedUntil: new Date(Date.now() + RESERVATION_MINUTES * 60 * 1000),
          },
        ],
        { session }
      );
      orderId = order._id;

      for (const productId of new Set(items.map((i) => String(i.product)))) {
        await refreshProductSummary(productId, session);
      }
    });
  } finally {
    await session.endSession();
  }

  // ---- 6. Ask Stripe to prepare the payment ----
  try {
    const intent = await stripe.paymentIntents.create(
      {
        amount: total, // pence, as Stripe expects
        currency: 'gbp',
        automatic_payment_methods: { enabled: true },
        receipt_email: input.email,
        metadata: { orderId: String(orderId), orderNumber, discountCode: discountCode ?? '' },
      },
      { idempotencyKey: `order-${orderId}` }
    );

    await Order.updateOne({ _id: orderId }, { stripePaymentIntentId: intent.id });

    return {
      orderId: String(orderId),
      orderNumber,
      clientSecret: intent.client_secret,
      subtotal,
      shippingCost,
      discount,
      discountCode: discountCode ?? null,
      total,
      reservedForMinutes: RESERVATION_MINUTES,
    };
  } catch (err) {
    // Stripe failed: don't leave stock held for an order that can't be paid
    console.error('Stripe PaymentIntent creation failed:', err);
    await releaseOrderReservation(orderId, 'Payment could not be started');
    throw new AppError('We could not start the payment. Please try again.', 502);
  }
}