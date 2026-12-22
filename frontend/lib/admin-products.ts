import { adminFetch } from './admin-api';
import type { AdminProductListItem, ProductStatus } from '@/types/admin';

export async function listAdminProducts(params: { page?: number; status?: ProductStatus; q?: string }) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.status) query.set('status', params.status);
  if (params.q) query.set('q', params.q);
  return adminFetch<AdminProductListItem[]>(`/admin/products?${query}`);
}