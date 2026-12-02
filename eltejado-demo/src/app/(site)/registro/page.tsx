import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/auth-forms";
import { safeNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = { title: "Crear cuenta", robots: { index: false } };

export default async function RegistroPage({ searchParams }: PageProps<"/registro">) {
  const sp = await searchParams;
  return (
    <AuthShell title="Crea tu cuenta" lead="Guarda tus datos de envío y sigue cada pedido en tiempo real.">
      <RegisterForm next={safeNext(sp.next)} />
    </AuthShell>
  );
}
