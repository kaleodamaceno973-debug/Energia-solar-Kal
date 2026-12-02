import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = { title: "Política de privacidad", alternates: { canonical: "/privacidad" } };

export default async function PrivacidadPage() {
  const { contact } = await getSiteContent();
  return (
    <LegalPage title="Política de privacidad" updated="1 de diciembre de 2026">
      <p>
        Esta política explica qué datos personales tratamos cuando compras, creas una cuenta o nos escribes, conforme al Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica
        3/2018 (LOPDGDD).
      </p>
      <h2>Responsable</h2>
      <p>
        El Tejado Solar (nombre comercial). Titular y NIF: los indicados en el aviso legal. Domicilio: {contact.address}. Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>.
      </p>
      <h2>Qué datos tratamos y para qué</h2>
      <table>
        <thead>
          <tr>
            <th>Finalidad</th>
            <th>Datos</th>
            <th>Base legal</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Gestionar tu pedido, el envío y la factura</td>
            <td>Nombre, email, teléfono, dirección, productos comprados</td>
            <td>Ejecución del contrato (art. 6.1.b RGPD)</td>
          </tr>
          <tr>
            <td>Tu cuenta de cliente</td>
            <td>Email, contraseña cifrada, datos de perfil</td>
            <td>Ejecución del contrato</td>
          </tr>
          <tr>
            <td>Responder consultas</td>
            <td>Nombre, email, teléfono y mensaje</td>
            <td>Consentimiento (art. 6.1.a)</td>
          </tr>
          <tr>
            <td>Obligaciones contables y fiscales</td>
            <td>Datos de facturación</td>
            <td>Obligación legal (art. 6.1.c)</td>
          </tr>
        </tbody>
      </table>
      <p>No tomamos decisiones automatizadas ni elaboramos perfiles con tus datos.</p>
      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        Los datos de pedidos, mientras dure la relación y después durante los plazos legales (6 años para documentación mercantil). Las consultas, hasta un año después de
        responderte. Puedes borrar tu cuenta cuando quieras.
      </p>
      <h2>Con quién los compartimos</h2>
      <ul>
        <li>Stripe Payments Europe (pago con tarjeta). No guardamos los datos de tu tarjeta.</li>
        <li>Supabase (alojamiento de la base de datos, en la UE) y Vercel (alojamiento web).</li>
        <li>El proveedor de email transaccional para enviarte la confirmación del pedido.</li>
        <li>La agencia de transporte, solo nombre, dirección y teléfono para la entrega.</li>
      </ul>
      <p>Todos actúan como encargados del tratamiento con contrato conforme al art. 28 RGPD. Si hay transferencias fuera del EEE, se amparan en cláusulas contractuales tipo.</p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <a href={`mailto:${contact.email}`}>{contact.email}</a>. Si crees que no
        hemos atendido bien tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">aepd.es</a>).
      </p>
      <p>
        Sobre cookies, consulta la <Link href="/cookies">política de cookies</Link>.
      </p>
    </LegalPage>
  );
}
