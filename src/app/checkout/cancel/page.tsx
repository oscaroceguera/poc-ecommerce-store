// src/app/checkout/cancel/page.tsx
import Link from "next/link";

export default function CancelPage() {
  return (
    <main className="mx-auto max-w-xl p-6 text-center">
      <h1 className="mb-4 text-3xl font-bold">Pago cancelado</h1>
      <p>No se hizo ningún cargo. Tu carrito sigue intacto.</p>
      <Link href="/cart" className="mt-6 inline-block underline">
        Volver al carrito
      </Link>
    </main>
  );
}
