import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { getSiteContent } from "@/lib/site-content";
import { FLAT_SHIPPING_CENTS, FREE_SHIPPING_FROM_CENTS, formatEUR } from "@/lib/money";

export const metadata: Metadata = { title: "Condiciones de compra", alternates: { canonical: "/terminos" } };

export default async function TerminosPage() {
  const { contact } = await getSiteContent();
  return (
    <LegalPage title="Condiciones de compra" updated="1 de diciembre de 2026">
      <p>Estas condiciones regulan las compras en la tienda online de El Tejado Solar. Al confirmar un pedido declaras haberlas leído y aceptado.</p>
      <h2>Precios</h2>
      <p>Todos los precios se muestran en euros con el 21 % de IVA incluido. El precio que se cobra es el que figura en el momento de confirmar el pago.</p>
      <h2>Envíos</h2>
      <ul>
        <li>Envío a península: {formatEUR(FLAT_SHIPPING_CENTS)}. Gratis a partir de {formatEUR(FREE_SHIPPING_FROM_CENTS)}.</li>
        <li>Baleares, Canarias, Ceuta y Melilla: consúltanos antes de comprar para calcular el coste.</li>
        <li>La entrega se hace a pie de calle. Si el acceso es complicado, te contactaremos antes.</li>
        <li>Al recibir el pedido, revisa el material. Tienes 24 horas para comunicarnos golpes o faltas visibles.</li>
      </ul>
      <h2>Pago</h2>
      <p>Pago con tarjeta a través de Stripe. También aceptamos transferencia y Bizum si lo acuerdas con nosotros por teléfono.</p>
      <h2>Desistimiento</h2>
      <p>
        Tienes 14 días naturales desde la entrega para devolver el producto sin dar explicaciones, en su embalaje original y sin usar. Escríbenos a{" "}
        <a href={`mailto:${contact.email}`}>{contact.email}</a> indicando el número de pedido. El coste de devolución corre de tu cuenta salvo que el producto sea defectuoso.
        Te reembolsamos en un máximo de 14 días desde que recibimos el producto.
      </p>
      <h2>Garantía</h2>
      <p>
        Todos los productos tienen la garantía legal de 3 años del Real Decreto Legislativo 1/2007, además de la garantía comercial del fabricante cuando sea mayor (por
        ejemplo, en paneles e inversores).
      </p>
      <h2>Cancelaciones</h2>
      <p>
        Puedes cancelar un pedido desde <Link href="/cuenta">tu cuenta</Link> mientras esté pendiente de pago. Si ya está pagado pero no ha salido del almacén, escríbenos y
        lo anulamos con reembolso completo.
      </p>
      <h2>Ley aplicable</h2>
      <p>Se aplica la legislación española. Para cualquier conflicto, puedes acudir a los tribunales de tu domicilio o a la plataforma europea de resolución de litigios en línea.</p>
    </LegalPage>
  );
}
