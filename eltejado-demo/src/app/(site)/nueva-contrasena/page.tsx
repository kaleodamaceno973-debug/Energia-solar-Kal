import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { NewPasswordForm } from "@/components/auth/auth-forms";
import { getSession } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Nueva contraseña", robots: { index: false } };

export default async function NuevaContrasenaPage() {
  if (!(await getSession())) redirect("/recuperar");
  return (
    <AuthShell title="Crea tu contraseña nueva">
      <NewPasswordForm />
    </AuthShell>
  );
}
