import { Schema, model } from 'mongoose';
import { slugify } from '../../utils/slugify';

export interface IBrand {
  name: string;
  slug: string;
  logo?: string;
  isActive: boolean;
}

const brandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: [true, 'Brand name is required'], trim: true, maxlength: 60 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    logo: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

brandSchema.pre('validate', function () {
  if (this.name && (this.isModified('name') || !this.slug)) {
    this.slug = slugify(this.name);
  }
});

export const Brand = model<IBrand>('Brand', brandSchema);