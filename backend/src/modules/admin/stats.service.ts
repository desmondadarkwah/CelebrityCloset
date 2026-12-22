import { Order } from '../orders/order.model';
import { Variant } from '../products/variant.model';
import { Product } from '../products/product.model';

// Orders that count as real sales (paid and not undone)
const NOT_SALES = ['pending_payment', 'cancelled', 'refunded'];

async function salesSince(since: Date) {
  const [result] = await Order.aggregate<{ total: number; count: number }>([
    { $match: { createdAt: { $gte: since }, status: { $nin: NOT_SALES } } },
    { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
  ]);
  return { total: result?.total ?? 0, count: result?.count ?? 0 };
}

export async function getDashboardStats() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [today, last30Days, toPrepare, preparing, returnRequests, lowStock, recentOrders] = await Promise.all([
    salesSince(startOfToday),
    salesSince(thirtyDaysAgo),
    Order.countDocuments({ status: 'paid' }),
    Order.countDocuments({ status: 'processing' }),
    Order.countDocuments({ status: 'return_requested' }),

    // Sizes at or below their low-stock level (sold out first)
    Variant.aggregate([
      { $match: { isActive: true } },
      { $addFields: { available: { $subtract: ['$stock', '$reserved'] } } },
      { $match: { $expr: { $lte: ['$available', '$lowStockThreshold'] } } },
      {
        $lookup: {
          from: Product.collection.name,
          localField: 'product',
          foreignField: '_id',
          as: 'product',
          pipeline: [{ $project: { title: 1, status: 1 } }],
        },
      },
      { $unwind: '$product' },
      { $match: { 'product.status': 'published' } },
      { $sort: { available: 1 } },
      { $limit: 10 },
      { $project: { options: 1, available: 1, 'product._id': 1, 'product.title': 1 } },
    ]),

    Order.find({ status: { $ne: 'pending_payment' } })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderNumber status total shippingAddress.fullName createdAt')
      .lean(),
  ]);

  return { today, last30Days, toPrepare, preparing, returnRequests, lowStock, recentOrders };
}