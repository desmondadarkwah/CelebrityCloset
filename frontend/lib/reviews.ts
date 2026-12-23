import { adminFetch } from './admin-api';
import type { ProductReviewsResponse, ReviewableItem, CreateReviewInput } from '@/types/review';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

// Public: approved reviews for one product (no sign-in needed)
export async function getProductReviews(productId: string, page = 1, limit = 5): Promise<ProductReviewsResponse> {
  const res = await fetch(`${API}/reviews/product/${productId}?page=${page}&limit=${limit}`, {
    cache: 'no-store',
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw new Error(json?.message ?? 'Could not load reviews');
  return json.data;
}

// Signed-in customer: items delivered but not yet reviewed
export async function getReviewableItems() {
  return (await adminFetch<ReviewableItem[]>('/reviews/reviewable')).data;
}

// Signed-in customer: submit a review (starts as "pending")
export async function createReview(input: CreateReviewInput) {
  return (
    await adminFetch<{ id: string; status: string }>('/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
  ).data;
}