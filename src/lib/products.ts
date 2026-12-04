import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

// Con Cache Components (activado por defecto en Next.js 16 con create-next-app)
// marcamos las lecturas del catálogo con "use cache" y una etiqueta "products".
// El webhook (parte 06) invalida esa etiqueta cuando cambia el stock.

export async function getProducts() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  return prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
  });
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product:${slug}`);

  return prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  return prisma.product.findMany({
    where: { active: true },
    select: { slug: true },
  });
}

/** "S,M,L,XL" -> ["S","M","L","XL"]; null -> [] (talla única) */
export function parseSizes(sizes: string | null): string[] {
  return sizes
    ? sizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
}
