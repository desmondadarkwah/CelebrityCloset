import { adminFetch } from './admin-api';
import type { OrderStatus } from '@/types/admin';

export interface DashboardStats {
  today: { total: number; count: number };
  last30Days: { total: number; count: number };
  toPrepare: number;
  preparing: number;
  returnRequests: number;
  lowStock: {
    _id: string;
    options: { size?: string; colour?: string; volume?: string };
    available: number;
    product: { _id: string; title: string };
  }[];
  recentOrders: {
    _id: string;
    orderNumber: string;
    status: OrderStatus;
    total: number;
    shippingAddress: { fullName: string };
    createdAt: string;
  }[];
}

export async function getDashboardStats() {
  return (await adminFetch<DashboardStats>('/admin/stats')).data;
}