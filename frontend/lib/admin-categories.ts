import { adminFetch } from './admin-api';

export const SIZE_SYSTEMS = [
  'letter',
  'clothing-numeric',
  'shoe',
  'waist-length',
  'kids-age',
  'volume',
  'dimensions',
  'one-size',
] as const;

export type SizeSystem = (typeof SIZE_SYSTEMS)[number];

export const SIZE_SYSTEM_LABELS: Record<SizeSystem, string> = {
  letter: 'Letter (XS–XXL)',
  'clothing-numeric': 'Numeric clothing (UK 8, 10…)',
  shoe: 'Shoes (UK / EU / US)',
  'waist-length': 'Waist × length (32×32)',
  'kids-age': "Kids' ages (2–3Y)",
  volume: 'Volume (50ml, 100ml)',
  dimensions: 'Dimensions (bags)',
  'one-size': 'One size',
};

export interface AdminCategoryNode {
  _id: string;
  name: string;
  slug: string;
  parent: string | null;
  sizeSystem: SizeSystem;
  isActive: boolean;
  productCount: number;
  children: AdminCategoryNode[];
}

export async function getAdminCategoryTree() {
  return (await adminFetch<AdminCategoryNode[]>('/categories/admin')).data;
}

export async function createCategory(input: { name: string; parent: string | null; sizeSystem: SizeSystem }) {
  return (await adminFetch<AdminCategoryNode>('/categories', {
    method: 'POST',
    body: JSON.stringify(input),
  })).data;
}

export async function updateCategory(
  id: string,
  input: { name?: string; sizeSystem?: SizeSystem; isActive?: boolean }
) {
  return (await adminFetch<AdminCategoryNode>(`/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })).data;
}

export async function deleteCategory(id: string) {
  await adminFetch<null>(`/categories/${id}`, { method: 'DELETE' });
}