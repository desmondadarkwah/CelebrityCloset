import { Schema, model, Types } from 'mongoose';

export const ORDER_STATUSES = [
  'pending_payment',
  'paid',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'return_requested',
  'returned',
  'refunded',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface IOrderItem {
  product: Types.ObjectId;
  variant: Types.ObjectId;
  title: string;
  brand: string;
  image?: string;
  optionLabel: string;
  unitPrice: number; // pence, LOCKED at the moment of purchase
  quantity: number;
  lineTotal: number;
}

export interface IAddress {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country: string; // ISO code
  phone: string;
}

export interface IStatusEntry {
  status: OrderStatus;
  at: Date;
  note?: string;
}

export interface IOrder {
  orderNumber: string;
  user?: Types.ObjectId; // empty for guest checkout
  email: string;
  items: IOrderItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;      // pence taken off by a discount code
  discountCode?: string; // e.g. "WELCOME10"
  total: number;
  currency: 'GBP';
  displayCurrency: string; // what the customer was browsing in
  displayRate: number;
  shippingAddress: IAddress;
  shippingMethod: { code: string; name: string; price: number; minDays: number; maxDays: number };
  status: OrderStatus;
  statusHistory: IStatusEntry[];
  stripePaymentIntentId?: string;
  reservedUntil?: Date; // stock hold expires at this time if unpaid
  carrier?: string;
  trackingNumber?: string;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variant: { type: Schema.Types.ObjectId, ref: 'Variant', required: true },
    title: { type: String, required: true },
    brand: { type: String, required: true },
    image: String,
    optionLabel: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const addressSchema = new Schema<IAddress>(
  {
    fullName: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    postcode: { type: String, required: true, trim: true, uppercase: true },
    country: { type: String, required: true, uppercase: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shippingCost: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    discountCode: { type: String, uppercase: true, trim: true, index: true },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'GBP' },
    displayCurrency: { type: String, default: 'GBP' },
    displayRate: { type: Number, default: 1 },
    shippingAddress: { type: addressSchema, required: true },
    shippingMethod: {
      code: { type: String, required: true },
      name: { type: String, required: true },
      price: { type: Number, required: true },
      minDays: { type: Number, required: true },
      maxDays: { type: Number, required: true },
    },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending_payment', index: true },
    statusHistory: {
      type: [{ status: { type: String, enum: ORDER_STATUSES }, at: Date, note: String }],
      default: [],
    },
    stripePaymentIntentId: { type: String, index: true },
    reservedUntil: { type: Date, index: true },
    carrier: String,
    trackingNumber: String,
  },
  { timestamps: true }
);

export const Order = model<IOrder>('Order', orderSchema);