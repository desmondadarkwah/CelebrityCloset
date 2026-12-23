'use client';

import { Heart } from 'lucide-react';
import { useWishlist } from '@/lib/wishlist-store';
import { useHasMounted } from '@/hooks/useHasMounted';

type Props = {
  product: { _id: string; slug: string; title: string; brandName?: string; image?: string };
  variant?: 'card' | 'page';
};

export function WishlistButton({ product, variant = 'card' }: Props) {
  const mounted = useHasMounted();
  const toggle = useWishlist((s) => s.toggle);
  const savedInStore = useWishlist((s) => s.items.some((i) => i.productId === product._id));
  const saved = mounted && savedInStore; // avoid a server/browser mismatch

  const handleClick = () =>
    toggle({
      productId: product._id,
      slug: product.slug,
      title: product.title,
      brandName: product.brandName,
      image: product.image,
    });

  if (variant === 'page') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        className="flex w-full items-center justify-center gap-2 border border-line py-3.5 text-sm transition-colors hover:border-ink"
      >
        <Heart size={16} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
        {saved ? 'Saved to wishlist' : 'Save to wishlist'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-paper/90 backdrop-blur transition-transform hover:scale-105"
    >
      <Heart size={16} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}