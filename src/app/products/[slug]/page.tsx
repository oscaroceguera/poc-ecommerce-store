import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatMXN } from "@/lib/money";
import { getProductBySlug, getProductSlugs, parseSizes } from "@/lib/products";
import { AddToCartButton } from "@/components/AddToCartButton";

// Pre-renderiza en el build todos los productos que existen hoy.
export async function generateStaticParams() {
  const products = await getProductSlugs();
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Producto no encontrado" };
  return {
    title: `${product.name} | Merch JSConf.mx`,
    description: product.description,
    openGraph: { images: [product.image] },
  };
}

async function ProductDetail({
  params,
}: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.active) notFound();

  const sizes = parseSizes(product.sizes);

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100">
        <Image
          src={product.image}
          alt={product.name}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-sm uppercase text-zinc-500">
          {product.category.name}
        </p>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <p className="text-2xl">{formatMXN(product.priceCents)}</p>
        <p className="text-zinc-600 dark:text-zinc-400">
          {product.description}
        </p>
        <p className="text-sm">
          {product.stock > 0 ? `${product.stock} disponibles` : "Agotado"}
        </p>
        {sizes.length > 0 && (
          <p className="text-sm">Tallas: {sizes.join(", ")}</p>
        )}
        <AddToCartButton
          product={{
            id: product.id,
            slug: product.slug,
            name: product.name,
            image: product.image,
            priceCents: product.priceCents,
            stock: product.stock,
          }}
          sizes={sizes}
        />
      </div>
    </div>
  );
}

export default function ProductPage(props: PageProps<"/products/[slug]">) {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <Link href="/" className="mb-6 inline-block text-sm underline">
        ← Volver al catálogo
      </Link>
      <Suspense fallback={<p>Cargando producto…</p>}>
        <ProductDetail params={props.params} />
      </Suspense>
    </main>
  );
}
