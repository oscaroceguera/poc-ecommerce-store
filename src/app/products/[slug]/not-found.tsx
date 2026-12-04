// src/app/products/[slug]/not-found.tsx
import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="mx-auto max-w-xl p-6 text-center">
      <h1 className="text-2xl font-bold">Ese producto no existe 🤔</h1>
      <Link href="/" className="mt-4 inline-block underline">
        Ver todo el merch
      </Link>
    </main>
  );
}
