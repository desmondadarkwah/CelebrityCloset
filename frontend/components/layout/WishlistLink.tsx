'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/lib/wishlist-store';
import { useHasMounted } from '@/hooks/useHasMounted';

export function WishlistLink({ className = '' }: { className?: string }) {
  const mounted = useHasMounted();
  const count = useWishlist((s) => s.items.length);
  const shown = mounted ? count : 0;

  return (
    <Link href="/wishlist" aria-label={`Wishlist${shown ? `, ${shown} saved` : ''}`} className={className}>
      <Heart size={20} strokeWidth={1.5} />
      {shown > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-paper">
          {shown}
        </span>
      )}
    </Link>
  );
}