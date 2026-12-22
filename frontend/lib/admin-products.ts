import { adminFetch } from './admin-api';
import type {
  AdminProductDetail,
  AdminProductImage,
  AdminProductListItem,
  ProductStatus,
} from '@/types/admin';

const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

// ---------- Products ----------

export async function listAdminProducts(params: { page?: number; status?: ProductStatus; q?: string }) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.status) query.set('status', params.status);
  if (params.q) query.set('q', params.q);
  return adminFetch<AdminProductListItem[]>(`/admin/products?${query}`);
}

export async function getAdminProduct(id: string) {
  return (await adminFetch<AdminProductDetail>(`/admin/products/${id}`)).data;
}

export interface NewProductInput {
  title: string;
  brand: string;
  category: string;
  description?: string;
  details?: string[];
  status: ProductStatus;
  variants: {
    options: { size?: string; colour?: string; volume?: string };
    price: number;
    compareAtPrice?: number;
    stock: number;
  }[];
}

export async function createProduct(input: NewProductInput) {
  return (await adminFetch<AdminProductDetail>('/admin/products', {
    method: 'POST',
    body: JSON.stringify(input),
  })).data;
}

export interface UpdateProductInput {
  title?: string;
  brand?: string;
  category?: string;
  description?: string;
  details?: string[];
  status?: ProductStatus;
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  return (await adminFetch<AdminProductDetail>(`/admin/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })).data;
}

export async function setProductImages(id: string, images: AdminProductImage[]) {
  return (await adminFetch<AdminProductDetail>(`/admin/products/${id}/images`, {
    method: 'PUT',
    body: JSON.stringify({ images }),
  })).data;
}

// ---------- Brands & categories (for the form's dropdowns) ----------

export interface BrandOption {
  _id: string;
  name: string;
  slug: string;
}

export interface CategoryNode {
  _id: string;
  name: string;
  slug: string;
  sizeSystem: string;
  children: CategoryNode[];
}

export async function getBrands(): Promise<BrandOption[]> {
  const res = await fetch(`${PUBLIC_API_URL}/brands`, { cache: 'no-store' });
  return (await res.json()).data;
}

export async function createBrand(name: string): Promise<BrandOption> {
  return (await adminFetch<BrandOption>('/brands', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })).data;
}

export async function getCategoryTree(): Promise<CategoryNode[]> {
  const res = await fetch(`${PUBLIC_API_URL}/categories`, { cache: 'no-store' });
  return (await res.json()).data;
}

// Turns the tree into a flat list: "Men › Footwear", "Men › Clothing", ...
export function flattenCategories(
  nodes: CategoryNode[],
  path: string[] = []
): { _id: string; label: string; sizeSystem: string }[] {
  return nodes.flatMap((node) => {
    const label = [...path, node.name].join(' › ');
    return [
      { _id: node._id, label, sizeSystem: node.sizeSystem },
      ...flattenCategories(node.children ?? [], [...path, node.name]),
    ];
  });
}