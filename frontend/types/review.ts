export interface Review {
  _id: string;
  authorName: string;
  optionLabel: string;
  rating: number;
  title?: string;
  body: string;
  reply?: string;
  createdAt: string;
}

export interface ReviewSummary {
  average: number;
  count: number;
  breakdown: Record<string, number>; // { "5": 12, "4": 3, ... }
}

export interface ProductReviewsResponse {
  summary: ReviewSummary;
  reviews: Review[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

// An item the customer received but hasn't reviewed yet
export interface ReviewableItem {
  orderNumber: string;
  productId: string;
  title: string;
  brand?: string;
  image?: string;
  optionLabel: string;
}

export interface CreateReviewInput {
  orderNumber: string;
  productId: string;
  rating: number;
  title?: string;
  body: string;
}