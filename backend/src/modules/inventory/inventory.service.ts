import mongoose from 'mongoose';
import { Variant } from '../products/variant.model';
import { InventoryLog } from './inventoryLog.model';
import { refreshProductSummary } from '../products/product.service';
import { AppError } from '../../utils/AppError';
import { AdjustStockInput } from './inventory.validation';

export async function adjustStock(variantId: string, input: AdjustStockInput, actorId: string) {
  const { change, reason, note } = input;
  const session = await mongoose.startSession();

  try {
    let result!: { variantId: string; stock: number };

    await session.withTransaction(async () => {
      // Atomic update: when removing stock, only succeed if there's enough
      const variant = await Variant.findOneAndUpdate(
        { _id: variantId, ...(change < 0 && { stock: { $gte: -change } }) },
        { $inc: { stock: change } },
        { returnDocument: 'after', session }
      );

      if (!variant) {
        const exists = await Variant.exists({ _id: variantId }).session(session);
        throw exists
          ? new AppError('Not enough stock to remove that many', 400)
          : new AppError('Variant not found', 404);
      }

      await InventoryLog.create(
        [{
          variant: variant._id,
          product: variant.product,
          change,
          reason,
          note,
          actor: actorId,
          resultingStock: variant.stock,
        }],
        { session }
      );

      await refreshProductSummary(variant.product, session);
      result = { variantId: String(variant._id), stock: variant.stock };
    });

    return result;
  } finally {
    await session.endSession();
  }
}

export async function getVariantLogs(variantId: string) {
  return InventoryLog.find({ variant: variantId })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('actor', 'name email')
    .lean();
}