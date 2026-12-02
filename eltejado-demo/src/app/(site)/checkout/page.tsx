import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { createClient, getSession } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };

export default async function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  const { cancelado } = await searchParams;
  const session = await getSession();
  let defaults = { email: "", fullName: "", phone: "", address: "", city: "", postalCode: "" };
  if (session) {
    const db = await createClient();
    const { data: profile } = await db.from("profiles").select("full_name, phone, address, city, postal_code").eq("id", session.userId).maybeSingle();
    defaults = {
      email: session.email ?? "",
      fullName: profile?.full_name ?? "",
      phone: profile?.phone ?? "",
      address: profile?.address ?? "",
      city: profile?.city ?? "",
      postalCode: profile?.postal_code ?? "",
    };
  }

  return (
    <div className="bg-dia/60">
      <div className="container-x py-10 sm:py-14">
        <h1 className="font-display text-[clamp(2rem,5vw,3.25rem)] leading-none font-bold">Finalizar compra</h1>
        <p className="mt-3 text-tinta-2">Pago seguro con tarjeta. Los precios se confirman en el servidor antes de cobrar.</p>
        {cancelado ? (
          <p role="status" className="mt-6 rounded-2xl bg-sol/15 px-5 py-4 text-[0.9375rem] ring-1 ring-sol/40">
            Has cancelado el pago y no se ha cobrado nada. Tu carrito sigue aquí cuando quieras terminar.
          </p>
        ) : null}
        <CheckoutForm defaults={defaults} signedIn={!!session} />
      </div>
    </div>
  );
}
