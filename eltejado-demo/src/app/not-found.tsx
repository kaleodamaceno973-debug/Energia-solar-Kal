import type { Metadata } from "next";
import { LostSun } from "@/components/site/lost-sun";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <main>
      <LostSun code="404" title="Esta página se ha quedado a la sombra" text="Puede que el enlace tenga un error. Vuelve al inicio o entra en la tienda." />
    </main>
  );
}
