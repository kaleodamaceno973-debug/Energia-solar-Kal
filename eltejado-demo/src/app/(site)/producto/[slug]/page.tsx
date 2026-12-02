import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ChevronRight, MessageCircle, ShieldCheck, Truck, Wrench } from "lucide-react";
import { ProductGallery } from "@/components/shop/product-gallery";
import { QuantityAdd } from "@/components/shop/quantity-add";
import { ProductCard } from "@/components/shop/product-card";
import { getKitItems, getProduct, getRelated } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site-content";
import { descriptionBlocks, cleanShort } from "@/lib/product-text";
import { discountPercent, formatEUR, FREE_SHIPPING_FROM_CENTS } from "@/lib/money";
import { productWhatsAppLink } from "@/lib/whatsapp";
import { siteUrl } from "@/lib/env";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "Producto no encontrado" };
  const desc = descriptionBlocks(p.description).find((b) => b.type === "p")?.text ?? p.name;
  return {
    title: p.name,
    description: desc.slice(0, 158),
    alternates: { canonical: `/producto/${p.slug}` },
    openGraph: { title: p.name, description: desc.slice(0, 158), images: p.images[0] ? [p.images[0]] : undefined },
  };
}

const STOCK: Record<string, { label: string; className: string }> = {
  in_stock: { label: "En stock · sale en 24-72 h", className: "text-hoja-texto" },
  backorder: { label: "Bajo pedido · te confirmamos plazo", className: "text-brasa" },
  out_of_stock: { label: "Agotado ahora mismo", className: "text-tinta-2" },
};

export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [kitItems, related, content] = await Promise.all([
    product.is_kit ? getKitItems(product.id) : Promise.resolve([]),
    getRelated(product),
    getSiteContent(),
  ]);

  const category = product.category as { slug: string; name: string } | null;
  const discount = discountPercent(product.price_cents, product.regular_price_cents);
  const stock = STOCK[product.stock_status] ?? STOCK.in_stock;
  const purchasable = product.price_cents != null && product.stock_status !== "out_of_stock";
  const blocks = descriptionBlocks(product.description);
  const short = cleanShort(product.short_description);
  const url = `${siteUrl}/producto/${product.slug}`;
  const kitSum = kitItems.reduce((s, k) => s + (k.unit_price_cents ?? 0) * k.quantity, 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku ?? undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    image: product.images.slice(0, 4),
    description: blocks.find((b) => b.type === "p")?.text,
    offers:
      product.price_cents != null
        ? {
            "@type": "Offer",
            priceCurrency: "EUR",
            price: (product.price_cents / 100).toFixed(2),
            availability:
              product.stock_status === "out_of_stock" ? "https://schema.org/OutOfStock" : product.stock_status === "backorder" ? "https://schema.org/BackOrder" : "https://schema.org/InStock",
            url,
          }
        : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-x pt-6 pb-16 sm:pt-8">
        <nav aria-label="Migas de pan" className="mb-6 text-sm text-tinta-2">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:text-tinta">
                Inicio
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight className="size-3.5" aria-hidden />
              <Link href="/tienda" className="hover:text-tinta">
                Tienda
              </Link>
            </li>
            {category ? (
              <li className="flex items-center gap-1">
                <ChevronRight className="size-3.5" aria-hidden />
                <Link href={`/tienda?cat=${category.slug}`} className="hover:text-tinta">
                  {category.name}
                </Link>
              </li>
            ) : null}
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
          <ProductGallery images={product.images} name={product.name} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.brand ? (
                <Link href={`/tienda?${new URLSearchParams({ ...(category ? { cat: category.slug } : {}), marca: product.brand })}`} className="rounded-full bg-dia px-3 py-1 text-sm font-semibold text-panel hover:bg-linea">
                  {product.brand}
                </Link>
              ) : null}
              {product.is_kit ? <span className="rounded-full bg-marino px-3 py-1 text-sm font-semibold text-white">Kit completo</span> : null}
              {discount ? <span className="rounded-full bg-brasa px-3 py-1 text-sm font-bold text-white">−{discount}%</span> : null}
            </div>
            <h1 className="mt-4 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.05] font-bold text-balance">{product.name}</h1>
            {product.sku ? <p className="mt-2 text-sm text-tinta-2">Ref. {product.sku}</p> : null}
            {short ? <p className="mt-4 text-lg text-tinta-2">{short}</p> : null}

            <div className="mt-6 rounded-[1.5rem] bg-dia p-5 sm:p-6">
              {product.price_cents != null ? (
                <>
                  <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                    <p className="font-display text-[2.5rem] leading-none font-bold tabular-nums">{formatEUR(product.price_cents)}</p>
                    {discount ? <p className="pb-1 text-lg text-tinta-2 line-through">{formatEUR(product.regular_price_cents)}</p> : null}
                  </div>
                  <p className="mt-1 text-sm text-tinta-2">IVA incluido</p>
                </>
              ) : (
                <p className="font-display text-2xl font-bold">Precio bajo consulta</p>
              )}
              <p className={`mt-3 font-semibold ${stock.className}`}>{stock.label}</p>
              <div className="mt-5">
                {purchasable ? (
                  <QuantityAdd
                    product={{
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      image: product.images[0] ?? null,
                      priceCents: product.price_cents!,
                    }}
                  />
                ) : null}
                <a
                  href={productWhatsAppLink(content.contact.whatsapp, product.name, url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn mt-3 w-full sm:w-auto ${purchasable ? "btn-outline" : "btn-sol"}`}
                >
                  <MessageCircle className="size-5" aria-hidden /> {purchasable ? "Preguntar por WhatsApp" : "Pedir precio por WhatsApp"}
                </a>
              </div>
            </div>

            <ul className="mt-6 grid gap-3 text-[0.9375rem] sm:grid-cols-3">
              <li className="flex items-start gap-2.5">
                <Truck className="mt-0.5 size-5 shrink-0 text-panel" aria-hidden />
                <span>Envío gratis desde {formatEUR(FREE_SHIPPING_FROM_CENTS).replace(",00", "")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-panel" aria-hidden />
                <span>Garantía oficial del fabricante</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Wrench className="mt-0.5 size-5 shrink-0 text-panel" aria-hidden />
                <Link href="/instalacion" className="underline decoration-linea underline-offset-4 hover:decoration-tinta">
                  Te lo instalamos y legalizamos
                </Link>
              </li>
            </ul>

            {kitItems.length ? (
              <section className="mt-10" aria-labelledby="kit-title">
                <h2 id="kit-title" className="font-display text-2xl font-bold">
                  Qué incluye el kit
                </h2>
                <ul className="mt-4 divide-y divide-linea rounded-[1.5rem] ring-1 ring-linea">
                  {kitItems.map((k) => {
                    const linked = k.product?.active ? k.product.slug : null;
                    return (
                      <li key={k.id} className="flex items-center gap-4 px-4 py-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-dia text-sm font-bold tabular-nums">{k.quantity}×</span>
                        <span className="min-w-0 flex-1 text-[0.9375rem] leading-snug">
                          {linked ? (
                            <Link href={`/producto/${linked}`} className="hover:underline">
                              {k.name}
                            </Link>
                          ) : (
                            k.name
                          )}
                        </span>
                        {k.unit_price_cents ? <span className="shrink-0 text-sm text-tinta-2 tabular-nums">{formatEUR(k.unit_price_cents * k.quantity)}</span> : null}
                      </li>
                    );
                  })}
                </ul>
                {kitSum && product.price_cents && kitSum > product.price_cents ? (
                  <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-semibold text-hoja-texto">
                    <BadgeCheck className="size-5" aria-hidden /> Por piezas sueltas costaría {formatEUR(kitSum)}: ahorras {formatEUR(kitSum - product.price_cents)}.
                  </p>
                ) : null}
              </section>
            ) : null}
          </div>
        </div>

        {blocks.length ? (
          <section className="mt-16 grid gap-6 border-t border-linea pt-12 lg:grid-cols-[17rem_1fr] lg:gap-14" aria-labelledby="desc-title">
            <h2 id="desc-title" className="font-display text-2xl font-bold">
              Descripción
            </h2>
            <div className="prose-product max-w-[68ch] text-[1.0625rem] leading-relaxed text-tinta">
              {blocks.map((b, i) =>
                b.type === "h" ? (
                  <h3 key={i} className="mt-8 mb-2 font-sans text-lg font-bold tracking-normal">
                    {b.text}
                  </h3>
                ) : b.type === "li" ? (
                  <p key={i} className="flex gap-2.5 pl-1">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sol" aria-hidden />
                    <span>{b.text}</span>
                  </p>
                ) : (
                  <p key={i}>{b.text}</p>
                ),
              )}
            </div>
          </section>
        ) : null}

        {related.length ? (
          <section className="mt-16 border-t border-linea pt-12" aria-labelledby="rel-title">
            <h2 id="rel-title" className="font-display text-2xl font-bold sm:text-3xl">
              {product.brand ? `Más de ${product.brand}` : "También te puede interesar"}
            </h2>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {related.slice(0, 4).map((p) => (
                <li key={p.id} className="flex">
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
