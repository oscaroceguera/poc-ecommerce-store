// src/app/checkout/success/page.tsx
import Link from "next/link";
import { Suspense } from "react";
import { ClearCart } from "@/components/ClearCart";
import { formatMXN } from "@/lib/money";
import { getStripe } from "@/lib/stripe";

async function SessionSummary({
  searchParams,
}: Pick<PageProps<"/checkout/success">, "searchParams">) {
  const { session_id } = await searchParams;
  if (typeof session_id !== "string") {
    return <p>No encontramos tu sesión de pago.</p>;
  }

  // Solo para mostrar. La orden se crea en el webhook, no aquí.
  const session = await getStripe().checkout.sessions.retrieve(session_id);

  if (session.payment_status !== "paid") {
    return (
      <p>Tu pago aún no se confirma (estado: {session.payment_status}).</p>
    );
  }

  return (
    <>
      <ClearCart />
      <p>
        Gracias
        {session.customer_details?.name
          ? `, ${session.customer_details.name}`
          : ""}
        . Pagaste <strong>{formatMXN(session.amount_total ?? 0)}</strong>.
      </p>
      <p className="text-sm text-zinc-500">
        Te enviaremos la confirmación a{" "}
        {session.customer_details?.email ?? "tu correo"}.
      </p>
    </>
  );
}

export default function SuccessPage(props: PageProps<"/checkout/success">) {
  return (
    <main className="mx-auto max-w-xl p-6 text-center">
      <h1 className="mb-4 text-3xl font-bold">¡Pago recibido! 🎉</h1>
      <Suspense fallback={<p>Confirmando pago…</p>}>
        <SessionSummary searchParams={props.searchParams} />
      </Suspense>
      <Link href="/" className="mt-6 inline-block underline">
        Seguir comprando
      </Link>
    </main>
  );
}
