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
  discountCode?: string; // the amount is always worked out by the server
}

export interface CheckoutResponse {
  orderId: string;
  orderNumber: string;
  clientSecret: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  discountCode: string | null;
  total: number;
  reservedForMinutes: number;
}

// Result of pressing "Apply" on a discount code
export interface DiscountPreview {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  amount: number;   // pence off
  subtotal: number; // pence
  appliesToSaleItems: boolean;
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