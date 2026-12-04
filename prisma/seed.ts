// prisma/seed.ts
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  }),
});

const img = (text: string, bg: string) =>
  `https://placehold.co/800x800/${bg}/ffffff/png?text=${encodeURIComponent(text)}`;

const categories = [
  { slug: "camisas", name: "Camisas" },
  { slug: "gorras", name: "Gorras" },
  { slug: "accesorios", name: "Accesorios" },
];

const products = [
  {
    slug: "playera-jsconf-mx-2026",
    name: "Playera JSConf.mx 2026",
    description: "Playera negra 100% algodón con el logo oficial de JSConf.mx.",
    priceCents: 45000,
    stock: 50,
    sizes: "S,M,L,XL",
    category: "camisas",
    image: img("Playera JSConf.mx", "111111"),
  },
  {
    slug: "playera-ajolote-dev",
    name: "Playera Ajolote Dev",
    description:
      "El ajolote más famoso del JavaScript mexicano, en playera rosa.",
    priceCents: 48000,
    stock: 30,
    sizes: "S,M,L,XL",
    category: "camisas",
    image: img("Ajolote Dev", "e5468a"),
  },
  {
    slug: "gorra-snapback-jsconf",
    name: "Gorra Snapback JSConf.mx",
    description: "Snapback negra con bordado amarillo JS.",
    priceCents: 38000,
    stock: 25,
    sizes: null,
    category: "gorras",
    image: img("Snapback JSConf", "222222"),
  },
  {
    slug: "gorra-dad-hat-ajolote",
    name: "Dad Hat Ajolote",
    description: "Gorra de tela suave con ajolote bordado.",
    priceCents: 35000,
    stock: 20,
    sizes: null,
    category: "gorras",
    image: img("Dad Hat Ajolote", "f7df1e"),
  },
  {
    slug: "taza-console-log",
    name: "Taza console.log('café')",
    description: "Taza de cerámica de 350 ml para depurar por las mañanas.",
    priceCents: 25000,
    stock: 40,
    sizes: null,
    category: "accesorios",
    image: img("console.log(cafe)", "333333"),
  },
  {
    slug: "pack-stickers",
    name: "Pack de stickers",
    description: "10 stickers de vinil resistentes al agua.",
    priceCents: 12000,
    stock: 200,
    sizes: null,
    category: "accesorios",
    image: img("Stickers", "0a7cff"),
  },
  {
    slug: "tote-bag-jsconf",
    name: "Tote bag JSConf.mx",
    description: "Bolsa de manta para cargar tu laptop y tus stickers.",
    priceCents: 30000,
    stock: 0, // agotado a propósito para probar ese estado
    sizes: null,
    category: "accesorios",
    image: img("Tote bag", "555555"),
  },
];

async function main() {
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
    });
  }

  for (const { category, ...p } of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { ...p, category: { connect: { slug: category } } },
      create: { ...p, category: { connect: { slug: category } } },
    });
  }

  const count = await prisma.product.count();
  console.log(
    `🌱 Seed listo: ${categories.length} categorías, ${count} productos`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
