import mongoose, { ClientSession, Types } from 'mongoose';
import { Product } from './product.model';
import { Variant } from './variant.model';
import { Brand } from '../brands/brand.model';
import { Category } from '../categories/category.model';
import { AppError } from '../../utils/AppError';
import { slugify } from '../../utils/slugify';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { CreateProductInput } from './product.validation';
import { getCategoryAndDescendantIds } from '../categories/category.service';
import {
  ListProductsQuery,
  SetImagesInput,
  UpdateProductInput,
  AdminListQuery,
} from './product.validation';
import { deleteImages } from '../uploads/upload.service';

// "nike-tech-fleece-set", or "nike-tech-fleece-set-2" if that's taken
async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugify(title);
  let slug = base;
  let n = 2;
  while (await Product.exists({ slug })) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

// Make typed text safe to use inside a search pattern ("c++" or "(" can't break it)
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// One-size variants are saved with no options at all (the database drops the empty section),
// so always hand back an empty object instead of nothing
const withOptions = <T extends { options?: unknown }>(v: T) => ({ ...v, options: v.options ?? {} });

// Search that matches the START of words, so "nik" finds Nike and "air for" finds Air Force 1.
// Every word typed must match the title, a tag, or the brand name.
async function buildSearchFilter(q: string) {
  const words = q.trim().split(/\s+/).filter(Boolean).slice(0, 5).map(escapeRegex);
  if (words.length === 0) return {};

  const brands = await Brand.find().select('_id name').lean(); // a shop has few brands, so this is cheap

  return {
    $and: words.map((word) => {
      const startOfWord = new RegExp(`(^|[^a-z0-9])${word}`, 'i');
      const brandIds = brands.filter((b) => startOfWord.test(b.name)).map((b) => b._id);
      return {
        $or: [
          { title: startOfWord },
          { tags: startOfWord },
          ...(brandIds.length ? [{ brand: { $in: brandIds } }] : []),
        ],
      };
    }),
  };
}

// Recalculate the product's summary from its variants:
// "from £X" price, in-stock flag, and sale info (onSale + biggest % off)
export async function refreshProductSummary(
  productId: Types.ObjectId | string,
  session?: ClientSession
) {
  const variants = await Variant.find({ product: productId, isActive: true })
    .session(session ?? null)
    .lean();

  const priceFrom = variants.length ? Math.min(...variants.map((v) => v.price)) : 0;
  const inStock = variants.some((v) => v.stock - v.reserved > 0);

  // Only sizes a customer can actually buy count towards the sale,
  // so a sold-out discounted size doesn't put the product on the Sale page
  const discounts = variants
    .filter((v) => v.stock - v.reserved > 0 && v.compareAtPrice != null && v.compareAtPrice > v.price)
    .map((v) => Math.floor((1 - v.price / v.compareAtPrice!) * 100));

  const onSale = discounts.length > 0;
  const maxDiscount = onSale ? Math.max(...discounts) : 0;

  await Product.updateOne({ _id: productId }, { priceFrom, inStock, onSale, maxDiscount }, { session });
}

// ADMIN: full product with every variant detail
export async function getProductById(id: Types.ObjectId | string) {
  const product = await Product.findById(id)
    .populate('brand', 'name slug')
    .populate('category', 'name slug sizeSystem')
    .lean();

  if (!product) throw new AppError('Product not found', 404);

  const variants = await Variant.find({ product: id }).sort({ createdAt: 1 }).lean();
  return { ...product, variants: variants.map(withOptions) };
}

// ADMIN: create a product and its variants together, all or nothing
export async function createProduct(input: CreateProductInput) {
  const [brandExists, categoryExists] = await Promise.all([
    Brand.exists({ _id: input.brand }),
    Category.exists({ _id: input.category }),
  ]);
  if (!brandExists) throw new AppError('Brand not found', 404);
  if (!categoryExists) throw new AppError('Category not found', 404);

  const { variants, ...productData } = input;
  const slug = await generateUniqueSlug(productData.title);

  const session = await mongoose.startSession();
  try {
    let productId!: Types.ObjectId;

    await session.withTransaction(async () => {
      const [product] = await Product.create([{ ...productData, slug }], { session });
      productId = product._id;

      await Variant.insertMany(
        variants.map((v) => ({ ...v, product: product._id })),
        { session }
      );

      await refreshProductSummary(product._id, session);
    });

    return getProductById(productId);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError('Duplicate size/colour combination or SKU', 409);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

// PUBLIC: what customers see, which is only published products and safe fields
export async function getPublishedProductBySlug(slug: string) {
  const product = await Product.findOne({ slug, status: 'published' })
    .populate('brand', 'name slug')
    .populate('category', 'name slug sizeSystem')
    .lean();

  if (!product) throw new AppError('Product not found', 404);

  const variants = await Variant.find({ product: product._id, isActive: true })
    .sort({ createdAt: 1 })
    .lean();

  return {
    ...product,
    variants: variants.map((v) => {
      const available = Math.max(0, v.stock - v.reserved);
      return {
        _id: v._id,
        options: v.options ?? {},
        price: v.price,
        compareAtPrice: v.compareAtPrice,
        available,
        isLowStock: available > 0 && available <= v.lowStockThreshold,
      };
    }),
  };
}

const SORTS = {
  newest: { createdAt: -1 },
  price_asc: { priceFrom: 1 },
  price_desc: { priceFrom: -1 },
} as const;

// PUBLIC: the shop grid
export async function listPublishedProducts(query: ListProductsQuery) {
  const { page, limit, category, brand, minPrice, maxPrice, inStock, onSale, sort, q } = query;
  const filter: Record<string, unknown> = { status: 'published' };

  if (category) {
    filter.category = { $in: await getCategoryAndDescendantIds(category) };
  }

  if (brand) {
    const found = await Brand.findOne({ slug: brand }).select('_id').lean();
    if (!found) {
      return { items: [], pagination: { page, limit, total: 0, totalPages: 0 } };
    }
    filter.brand = found._id;
  }

  if (minPrice != null || maxPrice != null) {
    filter.priceFrom = {
      ...(minPrice != null && { $gte: minPrice }),
      ...(maxPrice != null && { $lte: maxPrice }),
    };
  }

  if (inStock) filter.inStock = true;
  if (onSale) filter.onSale = true;
  if (q) Object.assign(filter, await buildSearchFilter(q));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .select('title slug brand images priceFrom inStock onSale maxDiscount ratingAvg ratingCount isFeatured')
      .populate('brand', 'name slug')
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

// ADMIN: replace a product's images (the array order = display order)
export async function setProductImages(productId: string, { images }: SetImagesInput) {
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  // Images that were removed get deleted from Cloudinary too, so we don't pay to store them
  const keptIds = new Set(images.map((i) => i.publicId));
  const removedIds = product.images.map((i) => i.publicId).filter((id) => !keptIds.has(id));

  product.set('images', images);
  await product.save();

  if (removedIds.length) await deleteImages(removedIds);

  return getProductById(productId);
}

// ADMIN: edit product details (title, description, status, etc.)
export async function updateProduct(productId: string, input: UpdateProductInput) {
  if (input.brand && !(await Brand.exists({ _id: input.brand }))) {
    throw new AppError('Brand not found', 404);
  }
  if (input.category && !(await Category.exists({ _id: input.category }))) {
    throw new AppError('Category not found', 404);
  }

  const product = await Product.findByIdAndUpdate(productId, input, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!product) throw new AppError('Product not found', 404);

  return getProductById(productId);
}

// ADMIN: list every product, including drafts and archived
export async function listAdminProducts({ page, limit, status, q }: AdminListQuery) {
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) Object.assign(filter, await buildSearchFilter(q));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('title slug status images priceFrom inStock brand category updatedAt')
      .populate('brand', 'name')
      .populate('category', 'name')
      .lean(),
    Product.countDocuments(filter),
  ]);

  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}