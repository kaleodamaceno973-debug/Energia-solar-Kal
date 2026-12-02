import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, FileCheck2, PlugZap, Ruler } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { InstallCalculator } from "@/components/home/install-calculator";
import { getInstallPrices, getServices } from "@/lib/catalog";
import { formatEUR } from "@/lib/money";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Instalación de placas solares",
  description: "Precios cerrados de instalación de paneles solares en teja o chapa, legalización y puesta en marcha. Provincia de Alicante y alrededores.",
  alternates: { canonical: "/instalacion" },
};

const STEPS = [
  { icon: Ruler, title: "Estudio", text: "Revisamos tu factura y tu tejado para dimensionar paneles, inversor y batería." },
  { icon: ClipboardCheck, title: "Presupuesto cerrado", text: "Material e instalación con precio final. Sin sorpresas en la obra." },
  { icon: PlugZap, title: "Montaje", text: "Instaladores propios. Estructura, cableado, protecciones y puesta en marcha." },
  { icon: FileCheck2, title: "Legalización", text: "Tramitamos el registro y la compensación de excedentes con tu distribuidora." },
];

export default async function InstalacionPage() {
  const [install, services] = await Promise.all([getInstallPrices(), getServices()]);
  const others = services.filter((s) => !/^Instalación \d+ paneles/i.test(s.name) && s.price_cents != null).slice(0, 12);

  return (
    <>
      <PageHero
        title="Te lo instalamos con precio cerrado"
        lead="Somos tienda y empresa instaladora. Elige el tipo de tejado y el número de paneles y verás lo que cuesta montarlo, antes de pedir nada."
        crumbs={[{ label: "Instalación" }]}
      />

      <section className="container-x py-14 sm:py-20" aria-labelledby="pasos">
        <h2 id="pasos" className="max-w-xl font-display text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight font-bold">
          Así trabajamos, de la factura al primer kWh
        </h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-[1.5rem] bg-white p-6 ring-1 ring-linea">
              <span className="font-display text-sm font-bold text-panel tabular-nums">Paso {i + 1}</span>
              <s.icon className="mt-4 size-8 text-sol" strokeWidth={1.5} aria-hidden />
              <h3 className="mt-4 font-sans text-lg font-bold tracking-normal">{s.title}</h3>
              <p className="mt-2 text-tinta-2">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-dia py-14 sm:py-20" aria-labelledby="calc">
        <div className="container-x">
          <h2 id="calc" className="mb-8 max-w-xl font-display text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight font-bold">
            Calcula el precio de montaje
          </h2>
          <InstallCalculator prices={install.prices} legalizationCents={install.legalization} startupCents={install.startup} />
        </div>
      </section>

      {others.length ? (
        <section className="container-x py-14 sm:py-20" aria-labelledby="servicios">
          <h2 id="servicios" className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight font-bold">
            Otros servicios
          </h2>
          <ul className="mt-8 divide-y divide-linea rounded-[1.5rem] bg-white ring-1 ring-linea">
            {others.map((s) => (
              <li key={s.id}>
                <Link href={`/producto/${s.slug}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-dia/60 sm:px-6">
                  <span className="text-[0.9375rem] font-medium">{s.name}</span>
                  <span className="shrink-0 font-display text-lg font-bold tabular-nums">{formatEUR(s.price_cents)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-tinta-2">
            ¿Tu caso no encaja?{" "}
            <Link href="/contacto?motivo=estudio" className="font-semibold text-panel hover:underline">
              Pide un estudio gratuito
            </Link>{" "}
            y te respondemos en 24 h laborables.
          </p>
        </section>
      ) : null}
    </>
  );
}
