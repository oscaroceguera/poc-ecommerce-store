import "server-only";
import Stripe from "stripe";

let stripeClient: Stripe | null = null;

// Cliente perezoso: así `next build` no truena si aún no tienes la llave.
export function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("Falta STRIPE_SECRET_KEY en .env");
    stripeClient = new Stripe(key); // usa la version de API fijada por el SDK
  }
  return stripeClient;
}
