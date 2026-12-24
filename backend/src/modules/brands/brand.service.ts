import { Brand } from './brand.model';
import { Product } from '../products/product.model';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { CreateBrandInput, UpdateBrandInput } from './brand.validation';

// PUBLIC: active brands only (used by the shop and the add-product dropdown)
export async function listBrands() {
  return Brand.find({ isActive: true }).sort({ name: 1 }).lean();
}

// ADMIN: every brand, with how many products use it
export async function listAdminBrands() {
  const [brands, counts] = await Promise.all([
    Brand.find().sort({ name: 1 }).lean(),
    Product.aggregate<{ _id: unknown; count: number }>([{ $group: { _id: '$brand', count: { $sum: 1 } } }]),
  ]);

  const countByBrand = new Map(counts.map((c) => [String(c._id), c.count]));
  return brands.map((b) => ({ ...b, productCount: countByBrand.get(String(b._id)) ?? 0 }));
}

export async function createBrand(input: CreateBrandInput) {
  try {
    return await Brand.create(input);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError('This brand already exists', 409);
    }
    throw err;
  }
}

// ADMIN: rename, hide/show, or change the logo.
// Uses save() so the model's hook updates the slug when the name changes
export async function updateBrand(id: string, input: UpdateBrandInput) {
  const brand = await Brand.findById(id);
  if (!brand) throw new AppError('Brand not found', 404);

  brand.set(input);
  try {
    await brand.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError('Another brand already has this name', 409);
    }
    throw err;
  }
  return brand.toObject();
}

// ADMIN: delete, only if no products use it
export async function deleteBrand(id: string) {
  const brand = await Brand.findById(id).select('name').lean();
  if (!brand) throw new AppError('Brand not found', 404);

  const used = await Product.countDocuments({ brand: id });
  if (used > 0) {
    throw new AppError(
      `${used} product${used === 1 ? ' uses' : 's use'} ${brand.name}. Hide the brand instead, or move those products to another brand first.`,
      409
    );
  }

  await Brand.deleteOne({ _id: id });
}