import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false } };

export default function RecuperarPage() {
  return (
    <AuthShell title="Recupera el acceso" lead="Te enviamos un enlace para crear una contraseña nueva.">
      <ResetForm />
    </AuthShell>
  );
}
