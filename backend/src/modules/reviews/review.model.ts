import { Schema, model, Types } from 'mongoose';

export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export interface IReview {
  product: Types.ObjectId;
  order: Types.ObjectId;
  user: Types.ObjectId;
  authorName: string;   // "Desmond A.": never the full name or email
  optionLabel: string;  // the size they bought, e.g. "UK 9"
  rating: number;       // 1–5
  title?: string;
  body: string;
  status: ReviewStatus;
  reply?: string;       // the owner's public reply
}

const reviewSchema = new Schema<IReview>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    authorName: { type: String, required: true },
    optionLabel: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, maxlength: 100 },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: REVIEW_STATUSES, default: 'pending', index: true },
    reply: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// One review per product per order: no spamming
reviewSchema.index({ order: 1, product: 1 }, { unique: true });

export const Review = model<IReview>('Review', reviewSchema);