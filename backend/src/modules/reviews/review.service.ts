import { Types } from 'mongoose';
import { Review, ReviewStatus } from './review.model';
import { Order } from '../orders/order.model';
import { Product } from '../products/product.model';
import { User } from '../users/user.model';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { CreateReviewInput, ModerateReviewInput } from './review.validation';

// "Desmond Adarkwah" → "Desmond A."
function publicName(fullName: string): string {
  const [first, ...rest] = fullName.trim().split(/\s+/);
  const lastInitial = rest.length ? ` ${rest[rest.length - 1][0].toUpperCase()}.` : '';
  return `${first}${lastInitial}`;
}

// Recalculate a product's star average from APPROVED reviews only
export async function recomputeRating(productId: Types.ObjectId | string) {
  const [result] = await Review.aggregate<{ avg: number; count: number }>([
    { $match: { product: new Types.ObjectId(String(productId)), status: 'approved' } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  await Product.updateOne(
    { _id: productId },
    {
      ratingAvg: result ? Math.round(result.avg * 10) / 10 : 0, // e.g. 4.7
      ratingCount: result?.count ?? 0,
    }
  );
}

// ---------- Customers ----------

export async function createReview(userId: string, input: CreateReviewInput) {
  // Must be THEIR order, and it must have been delivered at some point
  const order = await Order.findOne({
    user: userId,
    orderNumber: input.orderNumber.toUpperCase(),
    'statusHistory.status': 'delivered',
  }).lean();

  if (!order) {
    throw new AppError('You can review items once your order has been delivered.', 403);
  }

  const item = order.items.find((i) => String(i.product) === input.productId);
  if (!item) throw new AppError("This product isn't part of that order.", 400);

  const user = await User.findById(userId).select('name').lean();
  if (!user) throw new AppError('Account not found', 404);

  try {
    const review = await Review.create({
      product: item.product,
      order: order._id,
      user: userId,
      authorName: publicName(user.name),
      optionLabel: item.optionLabel,
      rating: input.rating,
      title: input.title || undefined,
      body: input.body,
    });
    return { id: String(review._id), status: review.status };
  } catch (err) {
    if (isDuplicateKeyError(err)) throw new AppError("You've already reviewed this item.", 409);
    throw err;
  }
}

// Items the customer received but hasn't reviewed yet (for their account page)
export async function getReviewableItems(userId: string) {
  const [orders, existing] = await Promise.all([
    Order.find({ user: userId, 'statusHistory.status': 'delivered' })
      .sort({ createdAt: -1 })
      .select('orderNumber items')
      .lean(),
    Review.find({ user: userId }).select('order product').lean(),
  ]);

  const reviewed = new Set(existing.map((r) => `${r.order}-${r.product}`));

  return orders.flatMap((o) =>
    o.items
      .filter((i) => !reviewed.has(`${o._id}-${i.product}`))
      .map((i) => ({
        orderNumber: o.orderNumber,
        productId: String(i.product),
        title: i.title,
        brand: i.brand,
        image: i.image,
        optionLabel: i.optionLabel,
      }))
  );
}

// ---------- Public ----------

export async function listProductReviews(productId: string, page: number, limit: number) {
  const filter = { product: new Types.ObjectId(productId), status: 'approved' as const };

  const [reviews, total, breakdown, product] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('authorName optionLabel rating title body reply createdAt')
      .lean(),
    Review.countDocuments(filter),
    // How many 5★, 4★, 3★… (for the rating bars)
    Review.aggregate<{ _id: number; count: number }>([
      { $match: filter },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
    Product.findById(productId).select('ratingAvg ratingCount').lean(),
  ]);

  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  breakdown.forEach((b) => (counts[b._id] = b.count));

  return {
    summary: { average: product?.ratingAvg ?? 0, count: product?.ratingCount ?? 0, breakdown: counts },
    reviews,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

// ---------- Admin ----------

export async function listReviewsForAdmin(status: ReviewStatus, page: number) {
  const limit = 25;
  const [items, total] = await Promise.all([
    Review.find({ status })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate({ path: 'product', model: Product, select: 'title slug images' })
      .lean(),
    Review.countDocuments({ status }),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function moderateReview(reviewId: string, { status, reply }: ModerateReviewInput) {
  const review = await Review.findByIdAndUpdate(
    reviewId,
    { status, ...(reply !== undefined && { reply: reply || undefined }) },
    { returnDocument: 'after' }
  ).lean();
  if (!review) throw new AppError('Review not found', 404);

  await recomputeRating(review.product); // stars always match approved reviews
  return review;
}