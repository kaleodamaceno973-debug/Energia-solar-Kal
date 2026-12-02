import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Vista previa de la tienda",
  robots: { index: false },
};

const FEATURES = [
  "Pago con tarjeta (Stripe) y confirmación por email",
  "Área de cliente con el estado de cada pedido en directo",
  "Acceso con email o con Google",
  "Panel de administración: ventas, pedidos, productos y textos",
];

export default async function VersionCompletaPage() {
  const { contact } = await getSiteContent();
  return (
    <>
      <PageHero
        title="Esto es una vista previa"
        lead="Puedes recorrer la tienda, buscar entre los 1.939 productos y llenar el carrito. La compra, la cuenta y el panel funcionan en la versión completa, conectada a la base de datos."
        crumbs={[{ label: "Vista previa" }]}
      />
      <section className="container-x grid gap-10 py-14 sm:py-20 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold">Incluido en la versión completa</h2>
          <ul className="mt-5 space-y-3 text-[1.0625rem]">
            {FEATURES.map((f) => (
              <li key={f} className="flex gap-3">
                <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-sol" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[1.75rem] bg-dia p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">¿Quieres un presupuesto ya?</h2>
          <p className="mt-2 text-tinta-2">Te atendemos por WhatsApp con el mismo precio que ves en la tienda.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn bg-hoja-texto text-white">
              Escribir por WhatsApp
            </a>
            <Link href="/tienda" className="btn btn-outline">
              Seguir en la tienda
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
