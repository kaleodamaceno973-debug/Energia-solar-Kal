import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { ResetCookieChoice } from "@/components/site/reset-cookie-choice";

export const metadata: Metadata = { title: "Política de cookies", alternates: { canonical: "/cookies" } };

export default function CookiesPage() {
  return (
    <LegalPage title="Política de cookies" updated="1 de diciembre de 2026">
      <p>Usamos solo lo necesario para que la tienda funcione. No hay publicidad ni seguimiento de terceros.</p>
      <h2>Qué guardamos en tu navegador</h2>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Para qué</th>
            <th>Duración</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>sb-…-auth-token</td>
            <td>Mantener tu sesión iniciada (técnica)</td>
            <td>Hasta cerrar sesión</td>
          </tr>
          <tr>
            <td>ets-cart-v1</td>
            <td>Recordar tu carrito (almacenamiento local, técnica)</td>
            <td>Hasta que lo vacíes</td>
          </tr>
          <tr>
            <td>ets-cookies-v1</td>
            <td>Recordar tu elección sobre cookies (técnica)</td>
            <td>12 meses</td>
          </tr>
        </tbody>
      </table>
      <p>
        Si aceptas las cookies de estadística, se activaría una analítica sin cookies de terceros para contar visitas de forma agregada. En esta propuesta no hay ninguna
        instalada.
      </p>
      <h2>Cambiar tu elección</h2>
      <ResetCookieChoice />
    </LegalPage>
  );
}
