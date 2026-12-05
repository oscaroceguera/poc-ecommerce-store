// src/components/ClearCart.tsx
"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart";
import { useCartHydrated } from "@/store/useHydrated";

// Vacía el carrito una vez que ya se leyó localStorage
export function ClearCart() {
  const hydrated = useCartHydrated();
  const clear = useCartStore((s) => s.clear);
  useEffect(() => {
    if (hydrated) clear();
  }, [hydrated, clear]);
  return null;
}
