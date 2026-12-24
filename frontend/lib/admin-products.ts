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

// ---------- Sizes / variants ----------

export interface AddVariantInput {
  options: { size?: string; colour?: string; volume?: string };
  price: number;
  compareAtPrice?: number;
  stock: number;
}

export async function addVariant(productId: string, input: AddVariantInput) {
  return (await adminFetch<AdminProductDetail>(`/admin/products/${productId}/variants`, {
    method: 'POST',
    body: JSON.stringify(input),
  })).data;
}

export interface UpdateVariantInput {
  price?: number;
  compareAtPrice?: number | null; // null = end the sale
  isActive?: boolean;
}

export async function updateVariant(productId: string, variantId: string, input: UpdateVariantInput) {
  return (await adminFetch<AdminProductDetail>(`/admin/products/${productId}/variants/${variantId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })).data;
}

// Restock (+) or correct (−). Always recorded in the inventory log
export async function adjustStock(
  variantId: string,
  change: number,
  reason: 'restock' | 'correction',
  note?: string
) {
  return (await adminFetch<{ variantId: string; stock: number }>(`/inventory/variants/${variantId}/adjust`, {
    method: 'POST',
    body: JSON.stringify({ change, reason, note }),
  })).data;
}

// ---------- Brands ----------

export interface BrandOption {
  _id: string;
  name: string;
  slug: string;
}

export interface AdminBrand extends BrandOption {
  isActive: boolean;
  productCount: number;
}

// Active brands only (for the product form's dropdown)
export async function getBrands(): Promise<BrandOption[]> {
  const res = await fetch(`${PUBLIC_API_URL}/brands`, { cache: 'no-store' });
  return (await res.json()).data;
}

// Every brand, with product counts (for the Brands admin page)
export async function listAdminBrands() {
  return (await adminFetch<AdminBrand[]>('/brands/admin')).data;
}

export async function createBrand(name: string): Promise<BrandOption> {
  return (await adminFetch<BrandOption>('/brands', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })).data;
}

export async function updateBrand(id: string, input: { name?: string; isActive?: boolean }) {
  return (await adminFetch<AdminBrand>(`/brands/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })).data;
}

export async function deleteBrand(id: string) {
  await adminFetch<null>(`/brands/${id}`, { method: 'DELETE' });
}

// ---------- Categories ----------

export interface CategoryNode {
  _id: string;
  name: string;
  slug: string;
  sizeSystem: string;
  children: CategoryNode[];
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

// ---------- Money helpers ----------

// "120" or "120.00" or "£120" → 12000 pence (or null if invalid)
export function toPence(value: string): number | null {
  const cleaned = value.replace(/[£,\s]/g, '');
  if (!cleaned) return null;
  const pounds = Number(cleaned);
  return Number.isFinite(pounds) && pounds >= 0 ? Math.round(pounds * 100) : null;
}

// 12000 → "120.00" (for filling price inputs)
export function toPounds(pence?: number): string {
  return pence == null ? '' : (pence / 100).toFixed(2);
}