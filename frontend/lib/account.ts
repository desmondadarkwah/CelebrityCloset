import { adminFetch } from './admin-api';
import type { MyOrderSummary, MyOrderDetail, CheckoutDetails } from '@/types/account';

export async function getMyOrders() {
  return (await adminFetch<MyOrderSummary[]>('/account/orders')).data;
}

export async function getMyOrder(orderNumber: string) {
  return (await adminFetch<MyOrderDetail>(`/account/orders/${encodeURIComponent(orderNumber)}`)).data;
}

export async function getCheckoutDetails() {
  return (await adminFetch<CheckoutDetails | null>('/account/checkout-details')).data;
}