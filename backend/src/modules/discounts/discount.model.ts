import { Schema, model } from 'mongoose';

export const DISCOUNT_TYPES = ['percent', 'fixed'] as const;
export type DiscountType = (typeof DISCOUNT_TYPES)[number];

export interface IDiscount {
  code: string;            // always stored in CAPITALS, e.g. "WELCOME10"
  description?: string;    // for the admin, e.g. "Instagram launch"
  type: DiscountType;
  value: number;           // percent: 1–90 · fixed: pence (500 = £5)
  minSubtotal: number;     // pence. 0 = no minimum
  startsAt?: Date;
  expiresAt?: Date;
  maxUses?: number;        // total uses across all customers. Empty = unlimited
  onePerCustomer: boolean; // by email address
  excludeSaleItems: boolean;
  isActive: boolean;
}

const discountSchema = new Schema<IDiscount>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 200 },
    type: { type: String, enum: DISCOUNT_TYPES, required: true },
    value: { type: Number, required: true, min: 1 },
    minSubtotal: { type: Number, default: 0, min: 0 },
    startsAt: Date,
    expiresAt: Date,
    maxUses: { type: Number, min: 1 },
    onePerCustomer: { type: Boolean, default: false },
    excludeSaleItems: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Discount = model<IDiscount>('Discount', discountSchema);