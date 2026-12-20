import { Schema, model, Types } from 'mongoose';

export interface IVariantOptions {
  size?: string;   // 'M', 'UK 9', '32x32'
  colour?: string; // 'Black'
  volume?: string; // '100ml'
}

export interface IVariant {
  product: Types.ObjectId;
  sku?: string;
  options: IVariantOptions;
  price: number;           // in pence: £120.00 = 12000
  compareAtPrice?: number; // the "was" price, in pence
  stock: number;
  reserved: number;        // held in checkouts, not yet paid
  lowStockThreshold: number;
  isActive: boolean;
}

const isInteger = {
  validator: Number.isInteger,
  message: '{PATH} must be a whole number (pence)',
};

const variantSchema = new Schema<IVariant>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    sku: { type: String, trim: true, unique: true, sparse: true },
    options: {
      size: { type: String, trim: true },
      colour: { type: String, trim: true },
      volume: { type: String, trim: true },
    },
    price: { type: Number, required: true, min: 0, validate: isInteger },
    compareAtPrice: { type: Number, min: 0, validate: isInteger },
    stock: { type: Number, default: 0, min: 0, validate: isInteger },
    reserved: { type: Number, default: 0, min: 0, validate: isInteger },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// The same product can't have two identical variants (e.g. two "M, Black")
variantSchema.index(
  { product: 1, 'options.size': 1, 'options.colour': 1, 'options.volume': 1 },
  { unique: true }
);

// A "was" price must be higher than the current price
variantSchema.pre('validate', function () {
  if (this.compareAtPrice != null && this.compareAtPrice <= this.price) {
    this.invalidate('compareAtPrice', 'Compare-at price must be higher than the price');
  }
});

export const Variant = model<IVariant>('Variant', variantSchema);