import { Category } from './category.model';
import { AppError } from '../../utils/AppError';
import { CreateCategoryInput } from './category.validation';

const MAX_DEPTH = 3; // Department → Category → Subcategory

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
  let current = await Category.findById(categoryId).lean();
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
    if (err instanceof Error && 'code' in err && err.code === 11000) {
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