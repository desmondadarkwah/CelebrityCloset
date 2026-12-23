import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WishlistItem {
  productId: string;
  slug: string;
  title: string;
  brandName?: string;
  image?: string;
  addedAt: number;
}

type NewItem = Omit<WishlistItem, 'addedAt'>;

type WishlistState = {
  items: WishlistItem[];
  toggle: (item: NewItem) => void;
  remove: (productId: string) => void;
};

// Saved in the browser (like the cart), so guests can use it too
export const useWishlist = create<WishlistState>()(
  persist(
    (set) => ({
      items: [],
      toggle: (item) =>
        set((s) =>
          s.items.some((i) => i.productId === item.productId)
            ? { items: s.items.filter((i) => i.productId !== item.productId) }
            : { items: [{ ...item, addedAt: Date.now() }, ...s.items].slice(0, 100) }
        ),
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
    }),
    { name: 'cc-wishlist', partialize: (s) => ({ items: s.items }) }
  )
);