import { adminFetch } from './admin-api';

export type DiscountType = 'percent' | 'fixed';

export interface AdminDiscount {
  _id: string;
  code: string;
  description?: string;
  type: DiscountType;
  value: number; // percent, or pence for fixed
  minSubtotal: number; // pence
  startsAt?: string;
  expiresAt?: string;
  maxUses?: number;
  onePerCustomer: boolean;
  excludeSaleItems: boolean;
  isActive: boolean;
  timesUsed: number;
  createdAt: string;
}

export interface DiscountInput {
  code?: string; // only when creating
  description?: string;
  type: DiscountType;
  value: number;
  minSubtotal: number;
  startsAt: string | null;
  expiresAt: string | null;
  maxUses: number | null;
  onePerCustomer: boolean;
  excludeSaleItems: boolean;
  isActive: boolean;
}

export async function listDiscounts() {
  return (await adminFetch<AdminDiscount[]>('/admin/discounts')).data;
}

export async function createDiscount(input: DiscountInput) {
  return (await adminFetch<AdminDiscount>('/admin/discounts', {
    method: 'POST',
    body: JSON.stringify(input),
  })).data;
}

export async function updateDiscount(id: string, input: Partial<DiscountInput>) {
  const { code: _ignored, ...rest } = input; // the code itself can't be changed
  return (await adminFetch<AdminDiscount>(`/admin/discounts/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(rest),
  })).data;
}

// What the owner sees in the Status column
export function discountStatus(d: AdminDiscount): { label: string; tone: 'ok' | 'muted' | 'warn' } {
  const now = Date.now();
  if (!d.isActive) return { label: 'Off', tone: 'muted' };
  if (d.expiresAt && new Date(d.expiresAt).getTime() < now) return { label: 'Expired', tone: 'muted' };
  if (d.maxUses && d.timesUsed >= d.maxUses) return { label: 'Used up', tone: 'muted' };
  if (d.startsAt && new Date(d.startsAt).getTime() > now) return { label: 'Scheduled', tone: 'warn' };
  return { label: 'Active', tone: 'ok' };
}