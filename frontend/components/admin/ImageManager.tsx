'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ImagePlus, ChevronLeft, ChevronRight, Trash2, Loader2 } from 'lucide-react';
import { uploadImage } from '@/lib/admin-uploads';
import { setProductImages } from '@/lib/admin-products';
import type { AdminProductImage } from '@/types/admin';

const MAX_IMAGES = 12;

type Props = {
  productId: string;
  productTitle: string;
  initialImages: AdminProductImage[];
};

export function ImageManager({ productId, productTitle, initialImages }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState(initialImages);
  const [uploading, setUploading] = useState(0); // how many are uploading right now
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Every change saves straight away. If saving fails, go back to the last saved version
  const save = async (next: AdminProductImage[], previous: AdminProductImage[]) => {
    setImages(next);
    setSaving(true);
    setError(null);
    try {
      const product = await setProductImages(productId, next);
      setImages(product.images);
    } catch (err) {
      setImages(previous);
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = MAX_IMAGES - images.length;
    const chosen = Array.from(files).slice(0, room);
    if (files.length > room) setError(`Only ${MAX_IMAGES} photos per product. Extra photos were skipped.`);

    setUploading(chosen.length);
    const uploaded: AdminProductImage[] = [];

    // Upload one at a time: kinder to slow mobile connections
    for (const file of chosen) {
      try {
        const img = await uploadImage(file);
        uploaded.push({ ...img, alt: productTitle });
      } catch (err) {
        setError((err as Error).message);
      }
      setUploading((n) => n - 1);
    }

    if (uploaded.length) await save([...images, ...uploaded], images);
    if (fileInput.current) fileInput.current.value = '';
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    save(next, images);
  };

  const remove = (index: number) => save(images.filter((_, i) => i !== index), images);

  const busy = uploading > 0 || saving;

  return (
    <section className="space-y-4 border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Photos</h2>
        <p className="text-xs text-muted">
          {saving ? 'Saving…' : uploading > 0 ? `Uploading ${uploading}…` : `${images.length}/${MAX_IMAGES} · saved`}
        </p>
      </div>
      <p className="text-xs text-muted">The first photo is the main one in the shop. Use the arrows to reorder.</p>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((img, i) => (
          <div key={img.publicId} className="group relative">
            <div className={`relative aspect-[4/5] overflow-hidden bg-paper ${i === 0 ? 'ring-2 ring-ink' : ''}`}>
              <Image src={img.url} alt={img.alt ?? ''} fill sizes="160px" className="object-cover" />
              {i === 0 && (
                <span className="absolute left-1 top-1 bg-ink px-1.5 py-0.5 text-[10px] text-paper">Main</span>
              )}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <div className="flex">
                <button type="button" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="Move left" className="p-1 disabled:opacity-20">
                  <ChevronLeft size={16} />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={busy || i === images.length - 1} aria-label="Move right" className="p-1 disabled:opacity-20">
                  <ChevronRight size={16} />
                </button>
              </div>
              <button type="button" onClick={() => remove(i)} disabled={busy} aria-label="Remove photo" className="p-1 text-muted hover:text-sale disabled:opacity-20">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}

        {/* Add button */}
        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={busy}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-2 border border-dashed border-ink/40 text-sm text-muted hover:border-ink hover:text-ink disabled:opacity-50"
          >
            {uploading > 0 ? <Loader2 size={22} className="animate-spin" /> : <ImagePlus size={22} strokeWidth={1.5} />}
            {uploading > 0 ? 'Uploading…' : 'Add photos'}
          </button>
        )}
      </div>

      {/* Hidden file picker: opens the camera roll on phones, multiple photos allowed */}
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && <p role="alert" className="text-sm text-sale">{error}</p>}
    </section>
  );
}