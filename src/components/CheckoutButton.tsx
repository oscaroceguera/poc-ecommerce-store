// src/components/CheckoutButton.tsx
"use client";

import { useState, useTransition } from "react";
import { createCheckoutSession } from "@/app/checkout/actions";
import { useCartStore } from "@/store/cart";

export function CheckoutButton() {
  const items = useCartStore((s) => s.items);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        disabled={isPending || items.length === 0}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            // Mandamos solo ids, tallas y cantidades
            const result = await createCheckoutSession(
              items.map(({ productId, size, quantity }) => ({
                productId,
                size,
                quantity,
              })),
            );
            if (result?.error) setError(result.error);
          })
        }
        className="rounded-lg bg-black px-6 py-3 font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {isPending ? "Redirigiendo a Stripe…" : "Pagar con Stripe"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
