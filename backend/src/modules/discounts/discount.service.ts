import { Discount } from './discount.model';
import { Order } from '../orders/order.model';
import { Variant } from '../products/variant.model';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { CreateDiscountInput, UpdateDiscountInput, PreviewDiscountInput } from './discount.validation';

const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

// An order "uses" a code while it's awaiting payment or paid.
// Expired-unpaid and cancelled orders don't count, so their use is freed
const COUNTS_AS_USED = { $ne: 'cancelled' as const };

export type DiscountLine = { lineTotal: number; onSale: boolean };

// Checks every rule and works out how much to take off. Throws a friendly error if the code can't be used
export async function evaluateDiscount(rawCode: string, { email, lines }: { email?: string; lines: DiscountLine[] }) {
  const code = rawCode.trim().toUpperCase();
  const d = await Discount.findOne({ code }).lean();

  if (!d || !d.isActive) throw new AppError("This code isn't valid.", 400);

  const now = new Date();
  if (d.startsAt && d.startsAt > now) throw new AppError("This code isn't active yet.", 400);
  if (d.expiresAt && d.expiresAt < now) throw new AppError('This code has expired.', 400);

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  if (subtotal < d.minSubtotal) {
    throw new AppError(`Spend ${pounds(d.minSubtotal)} or more to use this code.`, 400);
  }

  const eligible = lines.filter((l) => !(d.excludeSaleItems && l.onSale)).reduce((s, l) => s + l.lineTotal, 0);
  if (eligible === 0) throw new AppError("This code can't be used on sale items.", 400);

  if (d.maxUses) {
    const used = await Order.countDocuments({ discountCode: code, status: COUNTS_AS_USED });
    if (used >= d.maxUses) throw new AppError('This code has reached its limit.', 400);
  }

  if (d.onePerCustomer && email) {
    const usedBefore = await Order.exists({
      discountCode: code,
      email: email.toLowerCase(),
      status: COUNTS_AS_USED,
    });
    if (usedBefore) throw new AppError("You've already used this code.", 400);
  }

  const amount = d.type === 'percent' ? Math.round((eligible * d.value) / 100) : Math.min(d.value, eligible);

  return {
    code,
    type: d.type,
    value: d.value,
    amount, // pence taken off
    appliesToSaleItems: !d.excludeSaleItems,
  };
}

// PUBLIC: "Apply" button at checkout. Uses real prices from the database, never the browser's
export async function previewDiscount({ code, email, items }: PreviewDiscountInput) {
  const variants = await Variant.find({ _id: { $in: items.map((i) => i.variantId) }, isActive: true })
    .select('price compareAtPrice')
    .lean();
  const byId = new Map(variants.map((v) => [String(v._id), v]));

  const lines: DiscountLine[] = items.flatMap((i) => {
    const v = byId.get(i.variantId);
    return v
      ? [{ lineTotal: v.price * i.quantity, onSale: v.compareAtPrice != null && v.compareAtPrice > v.price }]
      : [];
  });
  if (lines.length === 0) throw new AppError('Your bag is empty.', 400);

  const result = await evaluateDiscount(code, { email, lines });
  return { ...result, subtotal: lines.reduce((s, l) => s + l.lineTotal, 0) };
}

// ---------- Admin ----------

export async function listDiscounts() {
  const [discounts, usage] = await Promise.all([
    Discount.find().sort({ createdAt: -1 }).lean(),
    Order.aggregate<{ _id: string; count: number }>([
      { $match: { discountCode: { $exists: true, $ne: null }, status: { $ne: 'cancelled' } } },
      { $group: { _id: '$discountCode', count: { $sum: 1 } } },
    ]),
  ]);
  const usedByCode = new Map(usage.map((u) => [u._id, u.count]));
  return discounts.map((d) => ({ ...d, timesUsed: usedByCode.get(d.code) ?? 0 }));
}

export async function createDiscount(input: CreateDiscountInput) {
  // null = "no start date / no expiry / unlimited", so leave those fields out entirely
  const { startsAt, expiresAt, maxUses, ...rest } = input;

  try {
    const d = await Discount.create({
      ...rest,
      ...(startsAt && { startsAt }),
      ...(expiresAt && { expiresAt }),
      ...(maxUses && { maxUses }),
    });
    return d.toObject();
  } catch (err) {
    if (isDuplicateKeyError(err)) throw new AppError('A code with this name already exists', 409);
    throw err;
  }
}

export async function updateDiscount(id: string, input: UpdateDiscountInput) {
  const d = await Discount.findById(id);
  if (!d) throw new AppError('Discount code not found', 404);

  // null means "remove this limit"
  for (const key of ['startsAt', 'expiresAt', 'maxUses'] as const) {
    if (input[key] === null) {
      d.set(key, undefined);
      delete input[key];
    }
  }
  d.set(input);

  // Re-check the percent cap against the saved type, in case only one of them changed
  if (d.type === 'percent' && d.value > 90) throw new AppError('Percentage discounts can be at most 90%', 400);

  await d.save();
  return d.toObject();
}