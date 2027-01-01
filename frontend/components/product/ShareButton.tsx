'use client';

import { useEffect, useRef, useState } from 'react';
import { Share2, Link2, Check, Mail, MessageCircle } from 'lucide-react';

type Props = { title: string; slug: string };

export function ShareButton({ title, slug }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Close the menu when clicking outside it, or pressing Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const url = () => `${window.location.origin}/products/${slug}`;
  const text = `${title} | Celebrity Closet`;

  const handleShare = async () => {
    // Phones: open the phone's own share sheet (WhatsApp, Instagram, Messages, etc.)
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: text, text: title, url: url() });
      } catch {
        /* the customer closed the share sheet: nothing to do */
      }
      return;
    }
    // Laptops: show our own menu
    setOpen((o) => !o);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 1500);
    } catch {
      /* clipboard blocked: rare, ignore */
    }
  };

  const enc = encodeURIComponent;
  const links = open
    ? [
        { label: 'WhatsApp', href: `https://wa.me/?text=${enc(`${title} ${url()}`)}`, icon: MessageCircle },
        { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url())}`, icon: Share2 },
        { label: 'X (Twitter)', href: `https://twitter.com/intent/tweet?url=${enc(url())}&text=${enc(title)}`, icon: Share2 },
        { label: 'Email', href: `mailto:?subject=${enc(text)}&body=${enc(`${title}\n${url()}`)}`, icon: Mail },
      ]
    : [];

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={handleShare}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-full items-center justify-center gap-2 border border-line px-5 py-3.5 text-sm transition-colors hover:border-ink"
      >
        <Share2 size={16} strokeWidth={1.5} /> Share
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-2 w-56 border border-line bg-paper py-1 text-sm shadow-lg">
          {links.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              role="menuitem"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface"
            >
              <Icon size={15} strokeWidth={1.5} /> {label}
            </a>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={copyLink}
            className="flex w-full items-center gap-3 border-t border-line px-4 py-2.5 text-left hover:bg-surface"
          >
            {copied ? <Check size={15} strokeWidth={1.5} /> : <Link2 size={15} strokeWidth={1.5} />}
            {copied ? 'Link copied' : 'Copy link'}
          </button>
        </div>
      )}
    </div>
  );
}