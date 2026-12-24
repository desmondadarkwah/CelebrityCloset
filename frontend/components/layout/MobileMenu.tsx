'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X, Heart, User, Package } from 'lucide-react';
import { NAV_LINKS, HELP_LINKS, ABOUT_LINKS } from '@/lib/navigation';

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

  const close = () => setOpen(false);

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
          <div className="absolute inset-0 bg-ink/40" onClick={close} />

          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col overflow-y-auto bg-paper p-6">
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl">Celebrity Closet</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={close}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {/* Shop */}
            <nav aria-label="Mobile" className="mt-8 flex flex-col">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className={`border-b border-line py-4 text-lg ${link.label === 'Sale' ? 'text-sale' : ''}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Quick links */}
            <div className="mt-8 grid grid-cols-3 gap-2 text-xs">
              <Link href="/wishlist" onClick={close} className="flex flex-col items-center gap-2 border border-line py-4">
                <Heart size={18} strokeWidth={1.5} /> Saved items
              </Link>
              <Link href="/account" onClick={close} className="flex flex-col items-center gap-2 border border-line py-4">
                <User size={18} strokeWidth={1.5} /> Account
              </Link>
              <Link href="/track-order" onClick={close} className="flex flex-col items-center gap-2 border border-line py-4">
                <Package size={18} strokeWidth={1.5} /> Track order
              </Link>
            </div>

            {/* Help & about */}
            <div className="mt-8 grid grid-cols-2 gap-6 pb-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-muted">Help</p>
                <ul className="mt-3 space-y-2.5">
                  {HELP_LINKS.filter((l) => l.href !== '/track-order').map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={close}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-muted">About</p>
                <ul className="mt-3 space-y-2.5">
                  {ABOUT_LINKS.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={close}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}