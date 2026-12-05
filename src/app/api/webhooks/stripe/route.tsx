// src/app/api/webhooks/stripe/route.ts
import { revalidateTag } from "next/cache";
import type Stripe from "stripe";
import { fulfillCheckoutSession } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) {
    return Response.json(
      { error: "Falta firma o STRIPE_WEBHOOK_SECRET" },
      { status: 400 },
    );
  }

  // ⚠️ Cuerpo CRUDO: si haces req.json() la firma ya no coincide.
  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, secret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "firma inválida";
    console.error(`❌ Webhook rechazado: ${message}`);
    return Response.json({ error: message }, { status: 400 }); // 4xx: Stripe no reintenta
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const result = await fulfillCheckoutSession(event.data.object.id);
        console.log(`✅ ${event.type} ${event.data.object.id} ->`, result);
        if (result.status === "created") {
          // El catálogo está cacheado con "use cache": refrescamos el stock.
          revalidateTag("products", { expire: 0 });
        }
        break;
      }
      default:
        console.log(`ℹ️ Evento ignorado: ${event.type}`);
    }
  } catch (err) {
    console.error("💥 Error procesando el webhook", err);
    return Response.json({ error: "handler failed" }, { status: 500 }); // 5xx: Stripe reintenta
  }

  return Response.json({ received: true });
}
