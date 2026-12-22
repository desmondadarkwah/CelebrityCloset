// ---------- Orders ----------

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned'
  | 'refunded';

export interface AdminOrderListItem {
  _id: string;
  orderNumber: string;
  email: string;
  status: OrderStatus;
  total: number;
  items: { quantity: number }[];
  shippingAddress: { fullName: string; country: string };
  createdAt: string;
}

export interface AdminOrderDetail {
  _id: string;
  orderNumber: string;
  email: string;
  status: OrderStatus;
  items: {
    product: string;
    variant: string;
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
  displayCurrency: string;
  shippingAddress: {
    fullName: string;
    line1: string;
    line2?: string;
    city: string;
    postcode: string;
    country: string;
    phone: string;
  };
  shippingMethod: { code: string; name: string; price: number; minDays: number; maxDays: number };
  statusHistory: { status: OrderStatus; at: string; note?: string }[];
  carrier?: string;
  trackingNumber?: string;
  createdAt: string;
}

// ---------- Products ----------

export type ProductStatus = 'draft' | 'published' | 'archived';

export interface AdminProductImage {
  url: string;
  publicId: string;
  alt?: string;
}

export interface AdminProductListItem {
  _id: string;
  title: string;
  slug: string;
  status: ProductStatus;
  images: AdminProductImage[];
  priceFrom: number;
  inStock: boolean;
  brand?: { _id: string; name: string };
  category?: { _id: string; name: string };
  updatedAt: string;
}

export interface AdminVariant {
  _id: string;
  options: { size?: string; colour?: string; volume?: string };
  sku?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  reserved: number;
  lowStockThreshold: number;
  isActive: boolean;
}

export interface AdminProductDetail {
  _id: string;
  title: string;
  slug: string;
  status: ProductStatus;
  description: string;
  details: string[];
  images: AdminProductImage[];
  priceFrom: number;
  inStock: boolean;
  brand: { _id: string; name: string; slug: string };
  category: { _id: string; name: string; slug: string; sizeSystem: string };
  variants: AdminVariant[];
}

// ---------- Shared ----------

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}