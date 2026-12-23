import { Schema, model, Types } from 'mongoose';
import { slugify } from '../../utils/slugify';

export const PRODUCT_STATUSES = ['draft', 'published', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface IProductImage {
  url: string;
  publicId: string; // Cloudinary ID, needed to delete the image later
  alt?: string;
}

export interface IProduct {
  title: string;
  slug: string;
  brand: Types.ObjectId;
  category: Types.ObjectId;
  description: string;
  details: string[];
  images: IProductImage[];
  status: ProductStatus;
  tags: string[];
  blockedCountries: string[]; // e.g. ['US'] for fragrance that can't ship there
  isFeatured: boolean;
  // Summary fields, updated automatically when variants change
  priceFrom: number; // lowest variant price, in pence
  inStock: boolean;
  onSale: boolean; // at least one in-stock size has a compare-at price
  maxDiscount: number; // biggest saving across in-stock sizes, as a % (e.g. 20)
  ratingAvg: number;
  ratingCount: number;
}

const imageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, trim: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 150 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    description: { type: String, default: '', maxlength: 5000 },
    details: { type: [String], default: [] },
    images: { type: [imageSchema], default: [] },
    status: { type: String, enum: PRODUCT_STATUSES, default: 'draft' },
    tags: { type: [String], default: [] },
    blockedCountries: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    priceFrom: { type: Number, default: 0, min: 0 },
    inStock: { type: Boolean, default: false },
    onSale: { type: Boolean, default: false },
    maxDiscount: { type: Number, default: 0, min: 0, max: 100 },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

// Indexes make the shop's common queries fast
productSchema.index({ status: 1, category: 1, createdAt: -1 });
productSchema.index({ status: 1, brand: 1 });
productSchema.index({ status: 1, priceFrom: 1 });
productSchema.index({ status: 1, onSale: 1, createdAt: -1 }); // the Sale page
productSchema.index({ title: 'text', tags: 'text' }); // for search

productSchema.pre('validate', function () {
  if (this.title && !this.slug) {
    this.slug = slugify(this.title);
  }
});

export const Product = model<IProduct>('Product', productSchema);