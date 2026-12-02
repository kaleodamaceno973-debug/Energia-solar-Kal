import Image from "next/image";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/require-admin";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { formatEUR } from "@/lib/money";

export const metadata = { title: "Productos" };
const PAGE = 40;

export default async function AdminProductos({ searchParams }: PageProps<"/admin/productos">) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const cat = typeof sp.cat === "string" && /^\d+$/.test(sp.cat) ? Number(sp.cat) : null;
  const page = Math.max(1, Number(sp.pagina) || 1);

  const { data: categories } = await db.from("categories").select("id, name").order("sort_order");
  let req = db.from("products").select("id, name, slug, brand, sku, price_cents, stock_status, active, images, category:categories(name)", { count: "exact" });
  if (q) for (const w of q.split(/\s+/).slice(0, 5)) req = req.or(`name.ilike.%${w.replace(/[\\%_,()]/g, " ")}%,sku.ilike.%${w.replace(/[\\%_,()]/g, " ")}%`);
  if (cat) req = req.eq("category_id", cat);
  const { data: products, count } = await req.order("updated_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  const pages = Math.ceil((count ?? 0) / PAGE);
  const link = (p: number) => {
    const s = new URLSearchParams();
    if (q) s.set("q", q);
    if (cat) s.set("cat", String(cat));
    if (p > 1) s.set("pagina", String(p));
    return `/admin/productos${s.size ? `?${s}` : ""}`;
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Productos</h1>
        <Link href="/admin/productos/nuevo" className="btn btn-sol min-h-11">
          <Plus className="size-5" aria-hidden /> Nuevo producto
        </Link>
      </div>
      <form className="mt-6 flex flex-col gap-2 sm:flex-row" action="/admin/productos">
        <label className="relative flex-1">
          <span className="sr-only">Buscar</span>
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-tinta-2" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Nombre o referencia" className="field h-11 pl-10" />
        </label>
        <label className="sr-only" htmlFor="cat">
          Categoría
        </label>
        <select id="cat" name="cat" defaultValue={cat ?? ""} className="field h-11 sm:w-56">
          <option value="">Todas las categorías</option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-tinta min-h-11">
          Filtrar
        </button>
      </form>
      <p className="mt-4 text-sm text-tinta-2">{(count ?? 0).toLocaleString("es-ES")} productos</p>
      <ul className="mt-3 divide-y divide-linea overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-linea">
        {(products ?? []).map((p) => (
          <li key={p.id} className="flex items-center gap-3 px-4 py-3 sm:gap-4">
            <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-linea">
              {p.images[0] ? <Image referrerPolicy="no-referrer" src={p.images[0]} alt="" fill sizes="48px" className="object-contain p-1" /> : null}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/productos/${p.id}`} className="line-clamp-1 font-medium hover:underline">
                {p.name}
              </Link>
              <p className="truncate text-xs text-tinta-2">
                {[p.category?.name, p.brand, p.sku].filter(Boolean).join(" · ")}
              </p>
            </div>
            <p className="hidden w-28 text-right font-semibold tabular-nums sm:block">{p.price_cents != null ? formatEUR(p.price_cents) : "Consultar"}</p>
            <ActiveToggle id={p.id} active={p.active} />
          </li>
        ))}
        {!products?.length ? <li className="p-10 text-center text-tinta-2">No hay productos con esta búsqueda.</li> : null}
      </ul>
      {pages > 1 ? (
        <nav aria-label="Paginación" className="mt-6 flex items-center justify-between text-sm">
          <span className="text-tinta-2">
            Página {page} de {pages}
          </span>
          <span className="flex gap-2">
            {page > 1 ? (
              <Link href={link(page - 1)} className="btn btn-outline min-h-10 px-4">
                Anterior
              </Link>
            ) : null}
            {page < pages ? (
              <Link href={link(page + 1)} className="btn btn-outline min-h-10 px-4">
                Siguiente
              </Link>
            ) : null}
          </span>
        </nav>
      ) : null}
    </>
  );
}
