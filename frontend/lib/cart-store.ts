import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const MAX_PER_ITEM = 10;

export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  title: string;
  brand: string;
  image?: string;
  optionLabel: string; // "UK 9", "M", "100ml"
  price: number;       // pence, display only. The server re-checks at checkout
  quantity: number;
  maxQuantity: number; // stock available when added
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

const limitFor = (max: number) => Math.min(max, MAX_PER_ITEM);

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,

      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          const limit = limitFor(item.maxQuantity);

          if (existing) {
            return {
              isOpen: true,
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, ...item, quantity: Math.min(i.quantity + quantity, limit) }
                  : i
              ),
            };
          }
          return {
            isOpen: true,
            items: [...state.items, { ...item, quantity: Math.min(quantity, limit) }],
          };
        }),

      removeItem: (variantId) =>
        set((state) => ({ items: state.items.filter((i) => i.variantId !== variantId) })),

      setQuantity: (variantId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.max(1, Math.min(quantity, limitFor(i.maxQuantity))) }
              : i
          ),
        })),

      clear: () => set({ items: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: 'cc-cart', // localStorage key
      partialize: (state) => ({ items: state.items }), // save items only, not "isOpen"
    }
  )
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);
export const cartSubtotal = (items: CartItem[]) =>
  items.reduce((sum, i) => sum + i.price * i.quantity, 0);