import { Types } from 'mongoose';
import { Category, ICategory } from './category.model';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { CreateCategoryInput } from './category.validation';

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