"use server";

import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { parseSizes } from "@/lib/products";
import { getStripe } from "@/lib/stripe";

// Lo ÚNICO que aceptamos del cliente: qué producto, qué talla y cuántos.
// Nada de precios ni nombres: eso lo leemos de la base de datos.
export type CheckoutLine = {
  productId: string;
  size: string | null;
  quantity: number;
};

export type CheckoutResult = { error: string };

const MAX_LINES = 20;
const MAX_QTY = 10;

function isValidLine(l: unknown): l is CheckoutLine {
  if (typeof l !== "object" || l === null) return false;
  const line = l as Record<string, unknown>;
  return (
    typeof line.productId === "string" &&
    (line.size === null || typeof line.size === "string") &&
    Number.isInteger(line.quantity) &&
    (line.quantity as number) >= 1 &&
    (line.quantity as number) <= MAX_QTY
  );
}

export async function createCheckoutSession(
  lines: CheckoutLine[],
): Promise<CheckoutResult> {
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > MAX_LINES) {
    return { error: "El carrito está vacío o es demasiado grande." };
  }
  if (!lines.every(isValidLine)) {
    return { error: "El carrito tiene datos inválidos." };
  }

  const ids = [...new Set(lines.map((l) => l.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, active: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  // Cantidad total por producto (la misma playera en M y L comparte stock)
  const qtyByProduct = new Map<string, number>();
  for (const l of lines) {
    qtyByProduct.set(
      l.productId,
      (qtyByProduct.get(l.productId) ?? 0) + l.quantity,
    );
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  for (const line of lines) {
    const product = byId.get(line.productId);
    if (!product) return { error: "Un producto ya no está disponible." };

    const sizes = parseSizes(product.sizes);
    if (
      sizes.length > 0
        ? !line.size || !sizes.includes(line.size)
        : line.size !== null
    ) {
      return { error: `Talla inválida para ${product.name}.` };
    }
    if ((qtyByProduct.get(product.id) ?? 0) > product.stock) {
      return { error: `Solo quedan ${product.stock} de ${product.name}.` };
    }

    lineItems.push({
      quantity: line.quantity,
      price_data: {
        currency: "mxn",
        unit_amount: product.priceCents, // 👈 precio de la BD, nunca del cliente
        product_data: {
          name: line.size ? `${product.name} (${line.size})` : product.name,
          images: [product.image],
          // Lo leeremos en el webhook para crear la orden y bajar stock
          metadata: { productId: product.id, size: line.size ?? "" },
        },
      },
    });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/checkout/cancel`,
    locale: "es-419",
    shipping_address_collection: { allowed_countries: ["MX"] },
    metadata: { source: "jsconf-merch-poc" },
  });

  if (!session.url) return { error: "Stripe no devolvió una URL de pago." };

  // redirect() lanza una excepción especial: no lo envuelvas en try/catch
  redirect(session.url);
}
