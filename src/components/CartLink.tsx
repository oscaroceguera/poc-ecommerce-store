// src/components/CartLink.tsx
"use client";

import Link from "next/link";
import { selectCount, useCartStore } from "@/store/cart";
import { useCartHydrated } from "@/store/useHydrated";

export function CartLink() {
  const hydrated = useCartHydrated();
  const count = useCartStore(selectCount);

  return (
    <Link
      href="/cart"
      className="rounded-full bg-black px-4 py-2 text-sm text-white dark:bg-white dark:text-black"
    >
      Carrito ({hydrated ? count : 0})
    </Link>
  );
}
