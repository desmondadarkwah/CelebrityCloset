import 'dotenv/config';
import mongoose from 'mongoose';
import { Product } from '../modules/products/product.model';
import { refreshProductSummary } from '../modules/products/product.service';

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!);

  const products = await Product.find().select('_id title').lean();
  for (const p of products) {
    await refreshProductSummary(p._id);
    console.log(`✔ ${p.title}`);
  }

  const onSale = await Product.find({ onSale: true }).select('title maxDiscount').lean();
  console.log(`\nDone. ${products.length} products refreshed. On sale now:`);
  onSale.forEach((p) => console.log(`  • ${p.title}: up to ${p.maxDiscount}% off`));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});