import { Types } from 'mongoose';
import { Category, ICategory } from './category.model';
import { Product } from '../products/product.model';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { CreateCategoryInput, UpdateCategoryInput } from './category.validation';

const MAX_DEPTH = 3; // Department → Category → Subcategory

type CategoryDoc = ICategory & { _id: Types.ObjectId };

// Get all active categories as a nested tree (for the menu)
export async function getCategoryTree() {
  const categories = await Category.find({ isActive: true })
    .sort({ order: 1, name: 1 })
    .lean();

  type CategoryNode = (typeof categories)[number] & { children: CategoryNode[] };

  const byId = new Map<string, CategoryNode>();
  categories.forEach((c) => byId.set(String(c._id), { ...c, children: [] }));

  const roots: CategoryNode[] = [];
  byId.forEach((node) => {
    if (node.parent) {
      byId.get(String(node.parent))?.children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

// ADMIN: every category (hidden ones too), with how many products sit directly in each
export async function getAdminCategoryTree() {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ order: 1, name: 1 }).lean(),
    Product.aggregate<{ _id: unknown; count: number }>([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);

  const countById = new Map(counts.map((c) => [String(c._id), c.count]));

  type AdminNode = (typeof categories)[number] & { productCount: number; children: AdminNode[] };

  const byId = new Map<string, AdminNode>();
  categories.forEach((c) =>
    byId.set(String(c._id), { ...c, productCount: countById.get(String(c._id)) ?? 0, children: [] })
  );

  const roots: AdminNode[] = [];
  byId.forEach((node) => {
    if (node.parent) {
      byId.get(String(node.parent))?.children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

// Work out how deep a category sits (Men = 1, Men > Clothing = 2, ...)
async function getDepth(categoryId: string): Promise<number> {
  let depth = 0;
  let current: CategoryDoc | null = await Category.findById(categoryId).lean();
  while (current) {
    depth++;
    current = current.parent ? await Category.findById(current.parent).lean() : null;
  }
  return depth;
}

export async function createCategory(input: CreateCategoryInput) {
  // Rule 1: the parent must exist
  if (input.parent) {
    const parentExists = await Category.exists({ _id: input.parent });
    if (!parentExists) {
      throw new AppError('Parent category not found', 404);
    }

    // Rule 2: no deeper than 3 levels
    if ((await getDepth(input.parent)) >= MAX_DEPTH) {
      throw new AppError(`Categories can only be ${MAX_DEPTH} levels deep`, 400);
    }
  }

  // Rule 3: no duplicate names under the same parent
  try {
    return await Category.create(input);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError('A category with this name already exists here', 409);
    }
    throw err;
  }
}

// ADMIN: rename, change size system, hide/show.
// Uses save() so the model's hook updates the slug when the name changes
export async function updateCategory(id: string, input: UpdateCategoryInput) {
  const category = await Category.findById(id);
  if (!category) throw new AppError('Category not found', 404);

  category.set(input);
  try {
    await category.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError('A category with this name already exists here', 409);
    }
    throw err;
  }
  return category.toObject();
}

// ADMIN: delete, only if it's empty (no sub-categories, no products)
export async function deleteCategory(id: string) {
  const category = await Category.findById(id).select('name').lean();
  if (!category) throw new AppError('Category not found', 404);

  const [children, products] = await Promise.all([
    Category.countDocuments({ parent: id }),
    Product.countDocuments({ category: id }),
  ]);

  if (children > 0) {
    throw new AppError(`${category.name} has sub-categories. Delete or hide those first.`, 409);
  }
  if (products > 0) {
    throw new AppError(
      `${products} product${products === 1 ? ' is' : 's are'} in ${category.name}. Move them to another category, or hide it instead.`,
      409
    );
  }

  await Category.deleteOne({ _id: id });
}

// Men → [Men, Clothing, Hoodies, Footwear, ...] so filtering by Men includes everything inside it
export async function getCategoryAndDescendantIds(rootId: string): Promise<string[]> {
  const all = await Category.find({ isActive: true }).select('_id parent').lean();

  const result: string[] = [rootId];
  const queue: string[] = [rootId];

  while (queue.length) {
    const current = queue.shift()!;
    for (const c of all) {
      if (c.parent && String(c.parent) === current) {
        result.push(String(c._id));
        queue.push(String(c._id));
      }
    }
  }
  return result;
}

// "men/footwear" → the Footwear category under Men, plus its breadcrumb trail and subcategories
export async function getCategoryByPath(path: string) {
  const slugs = path.split('/').filter(Boolean);
  if (slugs.length === 0 || slugs.length > MAX_DEPTH) {
    throw new AppError('Category not found', 404);
  }

  let parent: Types.ObjectId | null = null;
  const breadcrumb: { _id: Types.ObjectId; name: string; slug: string }[] = [];

  for (const slug of slugs) {
    const category: CategoryDoc | null = await Category.findOne({
      slug,
      parent,
      isActive: true,
    }).lean();

    if (!category) throw new AppError('Category not found', 404);

    breadcrumb.push({ _id: category._id, name: category.name, slug: category.slug });
    parent = category._id;
  }

  const current = breadcrumb[breadcrumb.length - 1];
  const children = await Category.find({ parent, isActive: true })
    .sort({ order: 1, name: 1 })
    .select('name slug')
    .lean();

  return { ...current, breadcrumb, children };
}