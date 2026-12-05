// src/lib/orders.ts
import "server-only";
import type Stripe from "stripe";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

type FulfillResult =
  | { status: "created"; orderId: string; needsReview: boolean }
  | { status: "duplicate" }
  | { status: "ignored"; reason: string };

/**
 * Crea la orden y descuenta stock para una Checkout Session pagada.
 * Es idempotente: si Stripe reenvía el mismo evento, no duplica nada.
 */
export async function fulfillCheckoutSession(
  sessionId: string,
): Promise<FulfillResult> {
  // 1) Atajo barato: ¿ya procesamos esta sesión?
  const existing = await prisma.order.findUnique({
    where: { stripeSessionId: sessionId },
  });
  if (existing) return { status: "duplicate" };

  // 2) Pedimos a Stripe la sesión y sus line items (con el producto expandido
  //    para leer la metadata productId/size que pusimos en la parte 05).
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    return {
      status: "ignored",
      reason: `payment_status=${session.payment_status}`,
    };
  }

  const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, {
    limit: 100,
    expand: ["data.price.product"],
  });

  const items = lineItems.data.flatMap((li) => {
    const product = li.price?.product as Stripe.Product | undefined;
    const productId = product?.metadata?.productId;
    if (!productId) return []; // p.ej. eventos de `stripe trigger`
    return [
      {
        productId,
        size: product.metadata.size || null,
        name: product.name,
        quantity: li.quantity ?? 1,
        unitPriceCents: li.price?.unit_amount ?? 0,
      },
    ];
  });

  if (items.length === 0) {
    return {
      status: "ignored",
      reason: "la sesión no trae productos del catálogo",
    };
  }

  // 3) Guardamos orden + stock en una sola transacción
  return recordPaidOrder({
    stripeSessionId: session.id,
    email: session.customer_details?.email ?? null,
    totalCents: session.amount_total ?? 0,
    currency: session.currency ?? "mxn",
    items,
  });
}

export type PaidOrderInput = {
  stripeSessionId: string;
  email: string | null;
  totalCents: number;
  currency: string;
  items: {
    productId: string;
    size: string | null;
    name: string;
    quantity: number;
    unitPriceCents: number;
  }[];
};

/** Orden + items + descuento de stock, todo o nada. Idempotente por stripeSessionId. */
export async function recordPaidOrder(
  input: PaidOrderInput,
): Promise<FulfillResult> {
  try {
    return await prisma.$transaction(async (tx) => {
      let needsReview = false;

      for (const item of input.items) {
        // Descuento condicional: solo si hay stock suficiente.
        const { count } = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (count === 0) needsReview = true; // ya cobramos: no fallamos, marcamos
      }

      const order = await tx.order.create({
        data: {
          stripeSessionId: input.stripeSessionId,
          email: input.email,
          totalCents: input.totalCents,
          currency: input.currency,
          status: needsReview ? "NEEDS_REVIEW" : "PAID",
          items: { create: input.items },
        },
      });

      return { status: "created" as const, orderId: order.id, needsReview };
    });
  } catch (err) {
    // Dos entregas simultáneas del mismo evento: la segunda choca con el @unique
    // y la transacción completa (incluido el stock) se revierte.
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return { status: "duplicate" };
    }
    throw err;
  }
}
