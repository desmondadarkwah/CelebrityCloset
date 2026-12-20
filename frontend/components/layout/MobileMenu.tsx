'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '@/lib/navigation';

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  // Stop the page behind from scrolling, and close on the Escape key
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5 lg:hidden"
      >
        <Menu size={20} strokeWidth={1.5} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          {/* Dark backdrop: tap to close */}
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />

          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-paper p-6">
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl">Celebrity Closet</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-10 flex flex-col">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`border-b border-line py-4 text-lg ${link.label === 'Sale' ? 'text-sale' : ''}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto flex flex-col gap-3 text-sm text-muted">
              <Link href="/account" onClick={() => setOpen(false)}>Account</Link>
              <Link href="/wishlist" onClick={() => setOpen(false)}>Wishlist</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}