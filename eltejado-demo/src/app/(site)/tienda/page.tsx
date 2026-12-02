import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackageSearch } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { ProductCard } from "@/components/shop/product-card";
import { CatalogFilters, CatalogToolbar } from "@/components/shop/catalog-filters";
import { Pagination } from "@/components/shop/pagination";
import { getBrands, getCategories, parseCatalogQuery, searchProducts } from "@/lib/catalog";

export async function generateMetadata({ searchParams }: PageProps<"/tienda">): Promise<Metadata> {
  const query = parseCatalogQuery(await searchParams);
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === query.cat);
  const title = cat ? cat.name : query.q ? `Resultados de «${query.q}»` : "Tienda solar";
  return {
    title,
    description: cat
      ? `${cat.name} con precio final IVA incluido y envío a toda España. Asesoramiento técnico gratuito.`
      : "Paneles, inversores, baterías y kits solares con precio final IVA incluido. Envío gratis desde 1.000 €.",
    alternates: { canonical: cat ? `/tienda?cat=${cat.slug}` : "/tienda" },
  };
}

export default async function TiendaPage({ searchParams }: PageProps<"/tienda">) {
  const raw = await searchParams;
  const query = parseCatalogQuery(raw);
  const [categories, brands, result] = await Promise.all([getCategories(), getBrands(query.cat), searchProducts(query)]);
  const cat = categories.find((c) => c.slug === query.cat);

  const cats = categories.map((c) => ({ slug: c.slug, name: c.name, total: Number(c.total) }));
  const brandList = brands.slice(0, 24).map((b) => ({ brand: b.brand, total: Number(b.total) }));
  const linkParams = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]),
  ) as Record<string, string | undefined>;

  return (
    <>
      <PageHero
        title={cat ? cat.name : "Tienda solar"}
        lead={
          cat
            ? `${Number(cat.total).toLocaleString("es-ES")} productos con precio final, IVA incluido.`
            : "Todo el catálogo con el precio final, IVA incluido. Si dudas qué elegir, te asesoramos gratis."
        }
        crumbs={cat ? [{ href: "/tienda", label: "Tienda" }, { label: cat.name }] : [{ label: "Tienda" }]}
      />
      <div className="container-x py-10 sm:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
          <Suspense>
            <CatalogFilters categories={cats} brands={brandList} />
          </Suspense>
          <div className="min-w-0">
            <Suspense>
              <CatalogToolbar total={result.total} />
            </Suspense>
            {result.items.length ? (
              <>
                <h2 className="sr-only">Productos</h2>
                <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 2xl:grid-cols-4">
                  {result.items.map((p, i) => (
                    <li key={p.id} className="flex">
                      <ProductCard product={p} priority={i < 4} />
                    </li>
                  ))}
                </ul>
                <Pagination page={result.page} pages={result.pages} params={linkParams} />
              </>
            ) : (
              <div className="mt-10 flex flex-col items-center rounded-[1.75rem] bg-dia px-6 py-16 text-center">
                <PackageSearch className="size-12 text-panel" aria-hidden />
                <h2 className="mt-4 font-display text-2xl font-bold">No hay productos con estos filtros</h2>
                <p className="mt-2 max-w-md text-tinta-2">
                  Prueba a quitar algún filtro o busca por marca o potencia. También puedes escribirnos y te buscamos la pieza.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/tienda" className="btn btn-tinta">
                    Ver todo el catálogo
                  </Link>
                  <Link href="/contacto" className="btn btn-outline">
                    Pedir asesoramiento
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
