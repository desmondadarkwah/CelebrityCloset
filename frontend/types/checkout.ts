export interface ShippingMethod {
  code: string;
  name: string;
  price: number;      // pence
  freeOver?: number;  // pence
  minDays: number;
  maxDays: number;
}

export interface ShippingCountry {
  code: string;
  name: string;
  currency: string;
  sizeRegion: 'UK' | 'EU' | 'US';
  zone: { name: string; methods: ShippingMethod[] };
}

export interface ShippingAddress {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country: string;
  phone: string;
}

export interface CheckoutRequest {
  email: string;
  items: { variantId: string; quantity: number }[];
  shippingAddress: ShippingAddress;
  shippingMethod: string;
  displayCurrency: string;
}

export interface CheckoutResponse {
  orderId: string;
  orderNumber: string;
  clientSecret: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  reservedForMinutes: number;
}

export interface OrderConfirmation {
  orderNumber: string;
  status: string;
  email: string;
  items: {
    title: string;
    brand: string;
    image?: string;
    optionLabel: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  shippingMethod: { name: string; minDays: number; maxDays: number };
  shippingAddress: { fullName: string; city: string; postcode: string; country: string };
}