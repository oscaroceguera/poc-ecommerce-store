// src/components/AddToCartButton.tsx
"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cart";

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    image: string;
    priceCents: number;
    stock: number;
  };
  sizes: string[];
};

export function AddToCartButton({ product, sizes }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const [size, setSize] = useState<string | null>(sizes[0] ?? null);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;

  return (
    <div className="flex flex-col gap-3">
      {sizes.length > 0 && (
        <label className="flex items-center gap-2">
          Talla
          <select
            value={size ?? ""}
            onChange={(e) => setSize(e.target.value)}
            className="rounded border px-2 py-1"
          >
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      )}
      <button
        type="button"
        disabled={soldOut}
        onClick={() => {
          addItem({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.image,
            priceCents: product.priceCents,
            size,
          });
          setAdded(true);
        }}
        className="rounded-lg bg-yellow-400 px-4 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-50"
      >
        {soldOut ? "Agotado" : "Agregar al carrito"}
      </button>
      {added && <p className="text-sm text-green-700">✓ Agregado al carrito</p>}
    </div>
  );
}
