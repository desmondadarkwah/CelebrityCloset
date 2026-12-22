import type { TrackingInfo } from './tracking';

export interface MyOrderSummary {
  orderNumber: string;
  status: string;
  statusLabel: string;
  total: number;
  createdAt: string;
  itemCount: number;
  images: string[];
  firstItemTitle?: string;
}

export interface MyOrderDetail extends TrackingInfo {
  email: string;
}

export interface CheckoutDetails {
  email: string;
  shippingAddress: {
    fullName: string;
    line1: string;
    line2?: string;
    city: string;
    postcode: string;
    country: string;
    phone: string;
  };
}