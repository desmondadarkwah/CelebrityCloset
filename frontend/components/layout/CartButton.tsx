'use client';

import { ShoppingBag } from 'lucide-react';
import { useCart, cartCount } from '@/lib/cart-store';
import { useHasMounted } from '@/hooks/useHasMounted';

export function CartButton() {
  const items = useCart((s) => s.items);
  const open = useCart((s) => s.open);
  const mounted = useHasMounted();
  const count = mounted ? cartCount(items) : 0;

  return (
    <button
      type="button"
      onClick={open}
      aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}
      className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/5"
    >
      <ShoppingBag size={20} strokeWidth={1.5} />
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-paper">
          {count}
        </span>
      )}
    </button>
  );
}