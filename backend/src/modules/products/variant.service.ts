import { Variant } from './variant.model';
import { Product } from './product.model';
import { InventoryLog } from '../inventory/inventoryLog.model';
import { refreshProductSummary, getProductById } from './product.service';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { AddVariantInput, UpdateVariantInput } from './variant.validation';

// ADMIN: add a new size/option to an existing product
export async function addVariant(productId: string, input: AddVariantInput, actorId: string) {
  const productExists = await Product.exists({ _id: productId });
  if (!productExists) throw new AppError('Product not found', 404);

  try {
    const variant = await Variant.create({ ...input, product: productId });

    // Starting stock is recorded, like any other stock change
    if (variant.stock > 0) {
      await InventoryLog.create({
        variant: variant._id,
        product: productId,
        change: variant.stock,
        reason: 'restock',
        note: 'Initial stock',
        actor: actorId,
        resultingStock: variant.stock,
      });
    }
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError('This product already has that size/colour, or the SKU is taken', 409);
    }
    throw err;
  }

  await refreshProductSummary(productId);
  return getProductById(productId);
}

// ADMIN: change a size's price, sale price, SKU, threshold or visibility
export async function updateVariant(productId: string, variantId: string, input: UpdateVariantInput) {
  const variant = await Variant.findOne({ _id: variantId, product: productId });
  if (!variant) throw new AppError('Size not found on this product', 404);

  const { compareAtPrice, options, ...rest } = input;
  variant.set(rest);
  if (options) variant.set('options', { ...variant.options, ...options });

  // null ends the sale, a number sets one, undefined leaves it alone
  if (compareAtPrice === null) {
    variant.set('compareAtPrice', undefined);
  } else if (compareAtPrice !== undefined) {
    variant.set('compareAtPrice', compareAtPrice);
  }

  try {
    await variant.save(); // runs the model's "sale price must be higher" check
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError('Another size already uses that size/colour or SKU', 409);
    }
    if (err instanceof Error && err.name === 'ValidationError') {
      throw new AppError(err.message.replace(/^.*?: /, ''), 400);
    }
    throw err;
  }

  await refreshProductSummary(productId);
  return getProductById(productId);
}