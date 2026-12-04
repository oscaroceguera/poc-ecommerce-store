// src/store/useHydrated.ts
"use client";

import { useSyncExternalStore } from "react";
import { useCartStore } from "./cart";

// true solo cuando el carrito ya leyó localStorage (en el cliente).
export function useCartHydrated() {
  return useSyncExternalStore(
    (onChange) => useCartStore.persist.onFinishHydration(onChange),
    () => useCartStore.persist.hasHydrated(),
    () => false, // en el servidor nunca está hidratado
  );
}
