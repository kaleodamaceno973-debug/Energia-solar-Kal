import "server-only";
import { redirect } from "next/navigation";
import { createClient, getSession } from "@/lib/supabase/server";

/**
 * Comprobación de administrador en el servidor. Se usa en cada página y en cada
 * server action del panel: el proxy protege la navegación, pero las acciones se
 * pueden invocar directamente y deben validar el rol por su cuenta.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/entrar?next=/admin");
  if (session.role !== "admin") redirect("/cuenta");
  // Cliente con la sesión del usuario: además, RLS exige is_admin() para escribir.
  return { session, db: await createClient() };
}
