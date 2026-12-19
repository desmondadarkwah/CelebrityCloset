import { Schema, model, Types } from 'mongoose';
import { slugify } from '../../utils/slugify';

// The size systems a category can use (from the PRD)
export const SIZE_SYSTEMS = [
  'letter',           // XS, S, M, L, XL
  'clothing-numeric', // UK 8, 10, 12 / EU / US
  'shoe',             // UK / EU / US / cm
  'waist-length',     // 32x32
  'kids-age',         // 2-3Y, 4-5Y
  'volume',           // 50ml, 100ml
  'dimensions',       // bags
  'one-size',
] as const;

export type SizeSystem = (typeof SIZE_SYSTEMS)[number];

export interface ICategory {
  name: string;
  slug: string;
  parent: Types.ObjectId | null;
  sizeSystem: SizeSystem;
  order: number;
  isActive: boolean;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: 60,
    },
    slug: { type: String, lowercase: true, trim: true },
    parent: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    sizeSystem: { type: String, enum: SIZE_SYSTEMS, default: 'one-size' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// "Clothing" can exist under Men AND Women, but not twice under Men
categorySchema.index({ parent: 1, slug: 1 }, { unique: true });

// Create the slug from the name automatically
categorySchema.pre('validate', function () {
  if (this.name && (this.isModified('name') || !this.slug)) {
    this.slug = slugify(this.name);
  }
});

export const Category = model<ICategory>('Category', categorySchema);