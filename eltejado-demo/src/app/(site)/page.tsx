import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/home/hero";
import { Story } from "@/components/home/story";
import { CategoryRail } from "@/components/home/category-rail";
import { FeaturedTabs } from "@/components/home/featured-tabs";
import { InstallCalculator } from "@/components/home/install-calculator";
import { Counters } from "@/components/home/counters";
import { Testimonials } from "@/components/home/testimonials";
import { Faq } from "@/components/home/faq";
import { RevealTitle } from "@/components/home/reveal-title";
import { getCategories, getFeatured, getInstallPrices, getKitItems, getProduct, getStoryPieces } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site-content";

export const revalidate = 300;

const BRANDS = ["Deye", "Huawei", "Victron", "BYD", "Pylontech", "JA Solar", "LONGi", "Fronius", "Tesla Energy", "Dyness", "LuxPower", "Hoymiles", "Aiko", "Sigenergy", "Fox ESS"];

export default async function HomePage() {
  const [content, categories, pieces, install, kits, inverters, batteries, panels] = await Promise.all([
    getSiteContent(),
    getCategories(),
    getStoryPieces(),
    getInstallPrices(),
    getFeatured("kits-solares"),
    getFeatured("inversores"),
    getFeatured("baterias"),
    getFeatured("paneles-solares"),
  ]);
  const kitProduct = pieces.kit ? await getProduct(pieces.kit.slug) : null;
  const kitParts = kitProduct ? await getKitItems(kitProduct.id) : [];
  const productTotal = categories.reduce((n, c) => n + Number(c.total), 0);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <Hero {...content.hero} reviews={content.stats.reviews} products={productTotal} />

      {/* Marcas */}
      <section aria-label="Marcas con las que trabajamos" className="border-b border-white/10 bg-noche py-6 text-white/55">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <ul className="flex w-max animate-marquee items-center gap-12 pr-12 font-display text-xl font-semibold tracking-tight whitespace-nowrap motion-reduce:animate-none sm:text-2xl">
            {[...BRANDS, ...BRANDS].map((b, i) => (
              <li key={i} aria-hidden={i >= BRANDS.length}>
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Story title={content.story.title} intro={content.story.intro} pieces={pieces} kitParts={kitParts.map((k) => ({ name: k.name, quantity: k.quantity }))} />

      {/* Transición noche → día */}
      <div aria-hidden className="h-40 bg-gradient-to-b from-noche via-[#2a3f7f] to-papel" />

      <section className="container-x py-16 sm:py-24" aria-labelledby="cat-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <RevealTitle id="cat-title" className="font-display text-title font-bold">
              Todo lo que lleva una instalación
            </RevealTitle>
            <p className="mt-4 max-w-xl text-lead text-tinta-2">Elige por familia. Cada producto muestra precio con IVA, stock y ficha técnica.</p>
          </div>
        </div>
        <div className="mt-8">
          <CategoryRail categories={categories.filter((c) => Number(c.total) > 0).map((c) => ({ ...c, total: Number(c.total) }))} />
        </div>
      </section>

      <section className="bg-dia py-16 sm:py-24" aria-labelledby="featured-title">
        <div className="container-x">
          <RevealTitle id="featured-title" className="font-display text-title font-bold">
            Lo más pedido este mes
          </RevealTitle>
          <div className="mt-8">
            <FeaturedTabs
              groups={[
                { slug: "kits-solares", label: "Kits solares", products: kits },
                { slug: "inversores", label: "Inversores", products: inverters },
                { slug: "baterias", label: "Baterías", products: batteries },
                { slug: "paneles-solares", label: "Paneles", products: panels },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-24" aria-labelledby="install-title">
        <div className="mb-10 grid gap-6 lg:grid-cols-2 lg:items-end">
          <RevealTitle id="install-title" className="font-display text-title font-bold">
            También lo instalamos. Con precio cerrado.
          </RevealTitle>
          <p className="text-lead text-tinta-2">
            Somos empresa instaladora. Mueve el control y mira cuánto cuesta montar tus paneles en tejado de teja o de chapa.
          </p>
        </div>
        <InstallCalculator prices={install.prices} legalizationCents={install.legalization} startupCents={install.startup} />
      </section>

      <section className="container-x pb-16 sm:pb-24" aria-label="El Tejado Solar en cifras">
        <Counters
          items={[
            { value: content.stats.reviews, label: "reseñas de 5 estrellas en Google" },
            { value: productTotal, label: "productos con precio publicado" },
            { value: content.stats.brands, suffix: "+", label: "marcas de primer nivel" },
            { value: 14, label: "días para cambios y devoluciones" },
          ]}
        />
      </section>

      <section className="overflow-hidden bg-dia py-16 sm:py-24" aria-labelledby="reviews-title">
        <div className="container-x mb-10">
          <RevealTitle id="reviews-title" className="font-display text-title font-bold">
            Lo que dicen quienes ya tienen su tejado solar
          </RevealTitle>
        </div>
        <Testimonials items={content.testimonials} />
      </section>

      {content.promoBanner.visible ? (
        <section className="container-x py-16 sm:py-24" aria-labelledby="promo-title">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-marino text-white">
            <Image src={content.promoBanner.image} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-30" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-marino via-marino/85 to-transparent" />
            <div className="max-w-xl p-8 sm:p-14">
              <h2 id="promo-title" className="font-display text-4xl font-bold sm:text-5xl">
                {content.promoBanner.title}
              </h2>
              <p className="mt-4 text-lead text-white/80">{content.promoBanner.text}</p>
              <Link href={content.promoBanner.href} className="btn btn-sol mt-8">
                {content.promoBanner.cta}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="container-x pb-20 sm:pb-28" aria-labelledby="faq-title">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <RevealTitle id="faq-title" className="font-display text-title font-bold">
            Preguntas frecuentes
          </RevealTitle>
          <Faq items={content.faq} />
        </div>
      </section>

      {/* CTA final: atardecer */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-papel via-[#ffd9a3] to-brasa pt-20 pb-40 text-center sm:pt-28" aria-labelledby="cta-title">
        <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 size-[36rem] translate-x-[-50%] translate-y-1/2 rounded-full bg-sol blur-[2px]" />
        <div className="container-x">
          <h2 id="cta-title" className="mx-auto max-w-3xl font-display text-title font-bold text-noche">
            Cuéntanos qué quieres alimentar y te decimos qué necesitas
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lead text-noche/75">
            Envíanos tu factura de la luz y unas fotos del tejado. El estudio es gratuito y sin compromiso.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/contacto?motivo=estudio" className="btn btn-tinta text-base">
              Pedir estudio gratuito
            </Link>
            <a href={`tel:+34${content.contact.phone.replace(/\D/g, "")}`} className="btn btn-outline bg-white/40 text-base">
              Llamar al {content.contact.phone}
            </a>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
