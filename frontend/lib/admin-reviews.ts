import { adminFetch } from './admin-api';

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface AdminReview {
  _id: string;
  product: { _id: string; title: string; slug: string; images: { url: string }[] } | null;
  authorName: string;
  optionLabel: string;
  rating: number;
  title?: string;
  body: string;
  reply?: string;
  status: ReviewStatus;
  createdAt: string;
}

type Pagination = { page: number; limit: number; total: number; totalPages: number };

export async function listAdminReviews(status: ReviewStatus, page = 1) {
  const res = await adminFetch<AdminReview[]>(`/admin/reviews?status=${status}&page=${page}`);
  return {
    items: res.data,
    pagination: (res as { pagination?: Pagination }).pagination ?? { page, limit: 25, total: res.data.length, totalPages: 1 },
  };
}

// Change status and/or reply. reply: '' removes the reply; leaving it out keeps it as it is
export async function moderateReview(id: string, input: { status: ReviewStatus; reply?: string }) {
  return (
    await adminFetch<AdminReview>(`/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
  ).data;
}