export interface ProductImage {
  url: string;
  publicId: string;
  alt?: string;
}

export interface BrandRef {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductListItem {
  _id: string;
  title: string;
  slug: string;
  brand: BrandRef;
  images: ProductImage[];
  priceFrom: number; // pence
  inStock: boolean;
  onSale?: boolean;
  maxDiscount?: number; // biggest % off across in-stock sizes
  ratingAvg: number;
  ratingCount: number;
  isFeatured: boolean;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: Pagination;
  message?: string;
}

export interface PublicVariant {
  _id: string;
  options: { size?: string; colour?: string; volume?: string };
  price: number;            // pence
  compareAtPrice?: number;  // pence
  available: number;
  isLowStock: boolean;
}

export interface CategoryRef {
  _id: string;
  name: string;
  slug: string;
  sizeSystem: string;
}

export interface ProductDetail extends ProductListItem {
  category: CategoryRef;
  description: string;
  details: string[];
  variants: PublicVariant[];
}