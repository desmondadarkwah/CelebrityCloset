import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '@/components/admin/ProductForm';

export const metadata: Metadata = { title: 'Add product' };

export default function NewProductPage() {
  return (
    <div className="max-w-3xl">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} /> Products
      </Link>
      <h1 className="mt-4 font-display text-4xl">Add product</h1>
      <p className="mt-1 text-sm text-muted">
        Fill in the details and sizes. You'll add photos on the next screen.
      </p>
      <div className="mt-8">
        <ProductForm />
      </div>
    </div>
  );
}