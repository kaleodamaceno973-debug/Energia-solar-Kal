import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { createClient, getSession } from "@/lib/supabase/server";
import { OrdersLive, type AccountOrder } from "@/components/account/orders-live";
import { ProfileForm } from "@/components/account/profile-form";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false } };

export default async function CuentaPage({ searchParams }: PageProps<"/cuenta">) {
  // El proxy ya protege la ruta; se comprueba de nuevo aquí (defensa en profundidad).
  const session = await getSession();
  if (!session) redirect("/entrar?next=/cuenta");
  const sp = await searchParams;

  const db = await createClient();
  const [{ data: profile }, { data: orders }] = await Promise.all([
    db.from("profiles").select("full_name, phone, address, city, postal_code").eq("id", session.userId).maybeSingle(),
    db
      .from("orders")
      .select("id, number, status, total_cents, created_at, items:order_items(name, quantity)")
      .eq("user_id", session.userId)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const first = (profile?.full_name ?? session.email).split(" ")[0];

  return (
    <div className="bg-dia/60">
      <div className="container-x py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(2rem,5vw,3.25rem)] leading-none font-bold">Hola, {first}</h1>
            <p className="mt-2 text-tinta-2">Tus pedidos y tus datos, en un sitio.</p>
          </div>
          <div className="flex gap-2">
            {session.role === "admin" ? (
              <Link href="/admin" className="btn btn-sol min-h-11">
                <ShieldCheck className="size-5" aria-hidden /> Panel de administración
              </Link>
            ) : null}
            <form action="/auth/salir" method="post">
              <button type="submit" className="btn btn-outline min-h-11">
                <LogOut className="size-5" aria-hidden /> Salir
              </button>
            </form>
          </div>
        </div>
        {sp.contrasena ? (
          <p role="status" className="mt-6 rounded-2xl bg-hoja/10 px-5 py-3 ring-1 ring-hoja/40">
            Contraseña actualizada.
          </p>
        ) : null}
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <OrdersLive userId={session.userId} initial={(orders ?? []) as AccountOrder[]} />
          <ProfileForm
            email={session.email}
            profile={{
              fullName: profile?.full_name ?? "",
              phone: profile?.phone ?? "",
              address: profile?.address ?? "",
              city: profile?.city ?? "",
              postalCode: profile?.postal_code ?? "",
            }}
          />
        </div>
      </div>
    </div>
  );
}
