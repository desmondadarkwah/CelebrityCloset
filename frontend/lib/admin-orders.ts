import { adminFetch } from './admin-api';
import type { AdminOrderDetail, AdminOrderListItem, OrderStatus } from '@/types/admin';

export async function listOrders(params: { page?: number; status?: OrderStatus; q?: string }) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.status) query.set('status', params.status);
  if (params.q) query.set('q', params.q);
  return adminFetch<AdminOrderListItem[]>(`/admin/orders?${query}`);
}

export async function getOrder(id: string) {
  return (await adminFetch<AdminOrderDetail>(`/admin/orders/${id}`)).data;
}

export async function updateOrderStatus(
  id: string,
  body: { status: OrderStatus; note?: string; carrier?: string; trackingNumber?: string }
) {
  return (await adminFetch<AdminOrderDetail>(`/admin/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })).data;
}

export async function cancelOrder(id: string, reason: string) {
  return (await adminFetch<AdminOrderDetail>(`/admin/orders/${id}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })).data;
}

export async function refundOrder(id: string) {
  return (await adminFetch<AdminOrderDetail>(`/admin/orders/${id}/refund`, { method: 'POST' })).data;
}

export async function receiveReturn(id: string, restock: boolean) {
  return (await adminFetch<AdminOrderDetail>(`/admin/orders/${id}/return/receive`, {
    method: 'POST',
    body: JSON.stringify({ restock }),
  })).data;
}