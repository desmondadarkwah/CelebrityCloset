'use client';

import { useEffect, useState, type PointerEvent } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import type { ProductImage } from '@/types/product';

const ZOOM = 2.5;

export function ProductGallery({ images, title }: { images: ProductImage[]; title: string }) {
  const [active, setActive] = useState(0);
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [viewerOpen, setViewerOpen] = useState(false);

  const count = images.length;
  const prev = () => setActive((i) => (i - 1 + count) % count);
  const next = () => setActive((i) => (i + 1) % count);

  // Full-screen viewer: lock page scroll, keyboard controls
  useEffect(() => {
    if (!viewerOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewerOpen(false);
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewerOpen]);

  if (count === 0) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center bg-surface text-sm text-muted">
        No image available
      </div>
    );
  }

  const current = images[active];

  // Desktop hover zoom: only for a real mouse, not touch
  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div>
      {/* Main image */}
      <div
        className="relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-surface"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setZooming(true)}
        onPointerLeave={() => setZooming(false)}
        onPointerMove={handleMove}
        onClick={() => setViewerOpen(true)}
        role="button"
        aria-label="Open full-screen image viewer"
      >
        <Image
          src={current.url}
          alt={current.alt ?? title}
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover transition-transform duration-200 ease-out"
          style={{ transform: zooming ? `scale(${ZOOM})` : 'scale(1)', transformOrigin: origin }}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-paper/90">
          <ZoomIn size={16} strokeWidth={1.5} />
        </span>
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <button
              key={img.publicId}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              aria-current={i === active}
              className={`relative aspect-square overflow-hidden bg-surface ${
                i === active ? 'ring-1 ring-ink' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Image src={img.url} alt="" fill sizes="10vw" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Full-screen viewer */}
      {viewerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-paper" role="dialog" aria-modal="true" aria-label="Image viewer">
          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-sm text-muted">
              {active + 1} / {count}
            </p>
            <button
              type="button"
              onClick={() => setViewerOpen(false)}
              aria-label="Close image viewer"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5"
            >
              <X size={22} strokeWidth={1.5} />
            </button>
          </div>

          <div className="relative flex-1">
            <Image
              src={current.url}
              alt={current.alt ?? title}
              fill
              sizes="100vw"
              quality={90}
              className="object-contain"
            />

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 shadow-sm"
                >
                  <ChevronLeft size={20} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 shadow-sm"
                >
                  <ChevronRight size={20} strokeWidth={1.5} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}