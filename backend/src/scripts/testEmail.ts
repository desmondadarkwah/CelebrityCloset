import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Order } from '../modules/orders/order.model';
import { notifyOrderStatus } from '../modules/email/notifications';

async function main() {
  const orderNumber = process.argv[2]?.toUpperCase();
  if (!orderNumber) {
    console.error('Usage: npm run email:test -- CC-000001');
    process.exit(1);
  }

  await connectDB();
  const order = await Order.findOne({ orderNumber }).select('_id status').lean();

  if (!order) {
    console.error(`No order ${orderNumber}`);
  } else {
    console.log(`Sending the "${order.status}" email for ${orderNumber}…`);
    await notifyOrderStatus(order._id);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});