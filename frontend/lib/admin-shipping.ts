import { adminFetch } from './admin-api';
import type { ShippingMethod } from '@/types/checkout';

export type SizeRegion = 'UK' | 'EU' | 'US';

export interface AdminCountry {
  _id: string;
  code: string;
  name: string;
  currency: string;
  sizeRegion: SizeRegion;
  enabled: boolean;
  zone: string;
}

export interface AdminZone {
  _id: string;
  name: string;
  methods: ShippingMethod[];
  countries: AdminCountry[];
}

// What we send when saving methods (freeOver: null removes the threshold)
export type MethodInput = Omit<ShippingMethod, 'freeOver'> & { freeOver: number | null };

export async function listZones() {
  return (await adminFetch<AdminZone[]>('/admin/shipping/zones')).data;
}

export async function createZone(input: { name: string; methods: MethodInput[] }) {
  return (await adminFetch<AdminZone>('/admin/shipping/zones', {
    method: 'POST',
    body: JSON.stringify(input),
  })).data;
}

export async function updateZone(id: string, input: { name?: string; methods?: MethodInput[] }) {
  return (await adminFetch<AdminZone>(`/admin/shipping/zones/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })).data;
}

export async function createCountry(input: {
  code: string;
  name: string;
  currency: string;
  sizeRegion: SizeRegion;
  zone: string;
}) {
  return (await adminFetch<AdminCountry>('/admin/shipping/countries', {
    method: 'POST',
    body: JSON.stringify(input),
  })).data;
}

export async function updateCountry(id: string, input: { zone?: string; enabled?: boolean }) {
  return (await adminFetch<AdminCountry>(`/admin/shipping/countries/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })).data;
}