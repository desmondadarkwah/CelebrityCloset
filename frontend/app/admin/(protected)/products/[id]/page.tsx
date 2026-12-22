'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getAdminProduct } from '@/lib/admin-products';
import { ImageManager } from '@/components/admin/ImageManager';
import { VariantsEditor } from '@/components/admin/VariantsEditor';
import { ProductDetailsForm } from '@/components/admin/ProductDetailsForm';
import type { AdminProductDetail } from '@/types/admin';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<AdminProductDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminProduct(id).then(setProduct).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="text-sm text-sale">{error}</p>;
  if (!product) return <p className="text-sm text-muted">Loading product…</p>;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft size={14} /> All products
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl">{product.title}</h1>
        {product.status === 'published' && (
          <Link
            href={`/products/${product.slug}`}
            target="_blank"
            className="flex items-center gap-1.5 text-sm text-muted underline underline-offset-4 hover:text-ink"
          >
            View in shop <ExternalLink size={14} />
          </Link>
        )}
      </div>

      <div className="mt-8 space-y-6">
        <ImageManager productId={product._id} productTitle={product.title} initialImages={product.images} />
        <VariantsEditor product={product} onChanged={setProduct} />
        <ProductDetailsForm product={product} onSaved={setProduct} />
      </div>
    </div>
  );
}