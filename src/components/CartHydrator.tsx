// src/components/CartHydrator.tsx
"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart";

export function CartHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);
  return null;
}
