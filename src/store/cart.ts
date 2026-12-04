"use client";

import { Product } from "@/generated/prisma/client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  priceCents: number;
  size: string | null;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (
    productId: string,
    size: string | null,
    quantity: number,
  ) => void;
  removeItem: (productId: string, size: string | null) => void;
  clear: () => void;
};

const sameLine = (
  a: { productId: string; size: string | null },
  productId: string,
  size: string | null,
) => a.productId === productId && a.size === size;

export const MAX_QTY_PER_LINE = 10;

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) =>
            sameLine(i, item.productId, item.size),
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                sameLine(i, item.productId, item.size)
                  ? {
                      ...i,
                      quantity: Math.min(
                        i.quantity + quantity,
                        MAX_QTY_PER_LINE,
                      ),
                    }
                  : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity }] };
        }),
      updateQuantity: (productId, size, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              sameLine(i, productId, size)
                ? {
                    ...i,
                    quantity: Math.min(Math.max(quantity, 0), MAX_QTY_PER_LINE),
                  }
                : i,
            )
            .filter((i) => i.quantity > 0),
        })),
      removeItem: (productId, size) =>
        set((state) => ({
          items: state.items.filter((i) => !sameLine(i, productId, size)),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "jsconf-merch-cart", // clave en localStorage
      storage: createJSONStorage(() => localStorage),
      version: 1,
      // No rehidratamos al crear el store: lo hacemos en <CartHydrator /> después
      // del primer render para que servidor y cliente pinten lo mismo.
      skipHydration: true,
    },
  ),
);

// Selectores derivados (no se guardan en el estado)
export const selectCount = (s: CartState) =>
  s.items.reduce((n, i) => n + i.quantity, 0);
export const selectSubtotalCents = (s: CartState) =>
  s.items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
