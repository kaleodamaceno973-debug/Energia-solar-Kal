import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Quiénes somos",
  description: "El Tejado Solar: tienda online de energía solar y empresa instaladora en Aspe (Alicante).",
  alternates: { canonical: "/sobre-nosotros" },
};

export default async function SobrePage() {
  const { stats, contact } = await getSiteContent();
  const facts = [
    { value: `${stats.years}+`, label: "años instalando placas solares" },
    { value: stats.products.toLocaleString("es-ES"), label: "productos con precio publicado" },
    { value: `${stats.brands}+`, label: "marcas de fabricante" },
    { value: String(stats.reviews), label: "opiniones en Google" },
  ];
  return (
    <>
      <PageHero title="No solo vendemos placas. Las instalamos." lead="Una tienda online con alma de instaladora: sabemos qué piezas funcionan juntas porque las montamos cada semana." crumbs={[{ label: "Quiénes somos" }]} />
      <section className="container-x grid gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div className="max-w-[62ch] space-y-5 text-[1.0625rem] leading-relaxed">
          <p>
            El Tejado Solar nació en Aspe (Alicante) como empresa instaladora. Con los años, los clientes empezaron a pedirnos el material para montarlo ellos mismos, o para
            sus segundas residencias, casetas de campo y autocaravanas. Así nació la tienda.
          </p>
          <p>
            Hoy vendemos a toda España paneles, inversores, baterías y kits completos, y seguimos haciendo instalaciones en la provincia. Esa doble mirada es la que nos permite
            recomendarte un kit con piezas compatibles entre sí, con su esquema de conexión, y no solo una lista de productos.
          </p>
          <p>
            Si tienes dudas antes de comprar, escríbenos. El asesoramiento técnico es gratuito y lo hace la misma gente que instala.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/tienda" className="btn btn-tinta">
              Ver la tienda
            </Link>
            <Link href="/contacto" className="btn btn-outline">
              Hablar con un técnico
            </Link>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[2rem] bg-noche">
          <Image src="/brand/banner.jpg" alt="Banner de El Tejado Solar con paneles solares sobre un tejado" width={1200} height={630} className="h-full w-full object-cover" sizes="(min-width:1024px) 45vw, 100vw" />
        </div>
      </section>
      <section className="bg-noche py-14 text-white sm:py-20" aria-label="Datos">
        <dl className="container-x grid grid-cols-2 gap-8 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse border-l border-white/15 pl-5">
              <dt className="mt-2 text-white/70">{f.label}</dt>
              <dd className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-none font-bold text-sol">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="container-x py-14 sm:py-20">
        <h2 className="font-display text-2xl font-bold">Dónde estamos</h2>
        <p className="mt-3 text-tinta-2">{contact.address}</p>
        <p className="mt-1 text-tinta-2">{contact.hours}</p>
      </section>
    </>
  );
}
