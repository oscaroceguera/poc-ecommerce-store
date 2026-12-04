// src/components/ProductCard.tsx
import Image from "next/image";
import Link from "next/link";
import { formatMXN } from "@/lib/money";

type Props = {
  product: {
    slug: string;
    name: string;
    image: string;
    priceCents: number;
    stock: number;
    category: { name: string };
  };
};

export function ProductCard({ product }: Props) {
  const soldOut = product.stock <= 0;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group rounded-xl border border-zinc-200 p-3 hover:shadow-md dark:border-zinc-800"
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-zinc-100">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition group-hover:scale-105"
        />
        {soldOut && (
          <span className="absolute left-2 top-2 rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">
            Agotado
          </span>
        )}
      </div>
      <p className="mt-3 text-xs uppercase text-zinc-500">
        {product.category.name}
      </p>
      <h2 className="font-semibold">{product.name}</h2>
      <p className="text-zinc-700 dark:text-zinc-300">
        {formatMXN(product.priceCents)}
      </p>
    </Link>
  );
}
