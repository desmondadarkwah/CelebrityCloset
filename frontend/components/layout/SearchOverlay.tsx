'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, X, ArrowRight } from 'lucide-react';
import { Price } from '@/components/locale/Price';
import type { ProductListItem } from '@/types/product';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';
const SUGGESTIONS = ['Nike', 'Tech Fleece', 'Puffer', 'Tracksuit', 'Perfume', 'Bag'];

export function SearchOverlay({ className = '' }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<ProductListItem[] | null>(null);
  const [loading, setLoading] = useState(false);

  // Close when the page changes
  useEffect(() => setOpen(false), [pathname]);

  // While open: focus the box, Esc closes, and the page behind can't scroll
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Live results: wait until they stop typing for 250ms, cancel old requests
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`${API}/products?q=${encodeURIComponent(term)}&limit=4`, { signal: controller.signal })
        .then((r) => r.json())
        .then((json) => {
          setResults(json?.success ? json.data : []);
          setLoading(false);
        })
        .catch(() => {
          /* aborted or offline: ignore */
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  const goTo = (term: string) => {
    const t = term.trim();
    if (!t) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(t)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    goTo(q);
  };

  return (
    <>
      <button type="button" aria-label="Search" onClick={() => setOpen(true)} className={className}>
        <Search size={20} strokeWidth={1.5} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Search">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />

          <div className="relative border-b border-line bg-paper">
            <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
              <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-ink pb-3">
                <Search size={20} strokeWidth={1.5} className="shrink-0 text-muted" />
                <input
                  ref={inputRef}
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search brands, sneakers, fragrances…"
                  maxLength={100}
                  aria-label="Search products"
                  className="w-full bg-transparent text-lg outline-none placeholder:text-muted"
                />
                <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="shrink-0 p-1">
                  <X size={20} strokeWidth={1.5} />
                </button>
              </form>

              {/* Before typing: quick suggestions */}
              {results === null && !loading && (
                <div className="mt-6">
                  <p className="text-xs uppercase tracking-[0.15em] text-muted">Popular searches</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => goTo(s)}
                        className="border border-line px-4 py-2 text-sm transition-colors hover:border-ink"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && <div className="mt-6 h-16 animate-pulse bg-line" />}

              {/* No matches */}
              {!loading && results?.length === 0 && (
                <p className="mt-6 text-sm text-muted">
                  No matches for <strong className="text-ink">“{q.trim()}”</strong>. Try a brand or product type,
                  like “Nike” or “jacket”.
                </p>
              )}

              {/* Live results */}
              {!loading && results && results.length > 0 && (
                <div className="mt-6">
                  <ul className="divide-y divide-line">
                    {results.map((p) => (
                      <li key={p._id}>
                        <Link
                          href={`/products/${p.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-4 py-3 hover:opacity-80"
                        >
                          <div className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden bg-surface">
                            {p.images[0] && (
                              <Image src={p.images[0].url} alt="" fill sizes="48px" className="object-cover" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1 text-sm">
                            <p className="text-xs uppercase tracking-wider text-muted">{p.brand?.name}</p>
                            <p className="truncate">{p.title}</p>
                          </div>
                          <p className="shrink-0 text-sm">
                            <Price pence={p.priceFrom} />
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => goTo(q)}
                    className="mt-4 flex items-center gap-2 text-sm underline underline-offset-4"
                  >
                    See all results for “{q.trim()}” <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}