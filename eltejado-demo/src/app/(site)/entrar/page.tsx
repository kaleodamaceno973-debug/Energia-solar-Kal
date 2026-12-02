import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/auth-forms";
import { safeNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

const ERRORS: Record<string, string> = {
  google: "El acceso con Google no está activado en esta demo. Entra con email y contraseña.",
  enlace: "El enlace ha caducado o ya se usó. Vuelve a intentarlo.",
};

export default async function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  const sp = await searchParams;
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  return (
    <AuthShell title="Hola de nuevo" lead="Entra para ver tus pedidos y comprar más rápido.">
      <LoginForm next={safeNext(sp.next)} notice={error} />
    </AuthShell>
  );
}
