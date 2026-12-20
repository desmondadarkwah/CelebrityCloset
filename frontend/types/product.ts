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