// src/app/page.tsx
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/products";

export default async function HomePage() {
  const products = await getProducts();

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Merch JSConf.mx</h1>
      {products.length === 0 ? (
        <p>No hay productos todavía. ¿Corriste el seed?</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
