// src/components/CartView.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { formatMXN } from "@/lib/money";
import {
  MAX_QTY_PER_LINE,
  selectSubtotalCents,
  useCartStore,
} from "@/store/cart";
import { useCartHydrated } from "@/store/useHydrated";
import { CheckoutButton } from "./CheckoutButton";

export function CartView() {
  const hydrated = useCartHydrated();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectSubtotalCents);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  if (!hydrated) return <p>Cargando carrito…</p>;

  if (items.length === 0) {
    return (
      <p>
        Tu carrito está vacío.{" "}
        <Link href="/" className="underline">
          Ver merch
        </Link>
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="divide-y">
        {items.map((item) => (
          <li
            key={`${item.productId}-${item.size ?? "unica"}`}
            className="flex items-center gap-4 py-4"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded bg-zinc-100">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="flex-1">
              <Link href={`/products/${item.slug}`} className="font-semibold">
                {item.name}
              </Link>
              {item.size && (
                <p className="text-sm text-zinc-500">Talla {item.size}</p>
              )}
              <p className="text-sm">{formatMXN(item.priceCents)}</p>
            </div>
            <input
              type="number"
              min={1}
              max={MAX_QTY_PER_LINE}
              value={item.quantity}
              onChange={(e) =>
                updateQuantity(
                  item.productId,
                  item.size,
                  Number(e.target.value),
                )
              }
              className="w-16 rounded border px-2 py-1"
              aria-label={`Cantidad de ${item.name}`}
            />
            <button
              type="button"
              onClick={() => removeItem(item.productId, item.size)}
              className="text-sm text-red-600 underline"
            >
              Quitar
            </button>
          </li>
        ))}
      </ul>
      <p className="text-right text-xl">
        Subtotal: <strong>{formatMXN(subtotal)}</strong>
      </p>
      <p className="text-right text-xs text-zinc-500">
        El total final se calcula en el servidor con los precios vigentes.
      </p>
      <CheckoutButton />
    </div>
  );
}
