import "server-only";
import { cache } from "react";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import { SHOWCASE, categoryOf, defaultOrder, likeToRegex, nameHasWords, priceOrder, showcaseData } from "@/lib/showcase";

export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type ProductCard = Pick<
  ProductRow,
  "id" | "slug" | "name" | "brand" | "price_cents" | "regular_price_cents" | "stock_status" | "is_kit" | "images"
> & { category: { slug: string; name: string } | null };

const CARD_COLUMNS =
  "id, slug, name, brand, price_cents, regular_price_cents, stock_status, is_kit, images, category:categories(slug, name)";

export const PAGE_SIZE = 24;

export { SORTS, type SortKey } from "@/lib/catalog-shared";
import { SORTS, type SortKey } from "@/lib/catalog-shared";

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
  cat: z.string().regex(/^[a-z0-9-]+$/).max(60).optional().catch(undefined),
  marca: z.string().trim().max(60).optional().catch(undefined),
  min: z.coerce.number().int().min(0).max(1_000_000).optional().catch(undefined),
  max: z.coerce.number().int().min(0).max(1_000_000).optional().catch(undefined),
  stock: z.enum(["1"]).optional().catch(undefined),
  oferta: z.enum(["1"]).optional().catch(undefined),
  orden: z.enum(Object.keys(SORTS) as [SortKey, ...SortKey[]]).optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).max(500).optional().catch(undefined),
});
export type CatalogQuery = z.infer<typeof catalogQuerySchema>;

export function parseCatalogQuery(sp: Record<string, string | string[] | undefined>): CatalogQuery {
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  return catalogQuerySchema.parse(flat);
}

/** Escapa los comodines de LIKE para que la búsqueda sea literal. */
function likeTerm(word: string) {
  return `%${word.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
}

function toCard(p: ProductRow): ProductCard {
  const { id, slug, name, brand, price_cents, regular_price_cents, stock_status, is_kit, images } = p;
  return { id, slug, name, brand, price_cents, regular_price_cents, stock_status, is_kit, images, category: categoryOf(p) };
}

function showcaseSearch(query: CatalogQuery) {
  const page = query.pagina ?? 1;
  const d = showcaseData();
  const cat = query.cat ? d.categories.find((c) => c.slug === query.cat) : null;
  if (query.cat && !cat) return { items: [] as ProductCard[], total: 0, page, pages: 0 };
  let list = d.products.filter(
    (p) =>
      (!cat || p.category_id === cat.id) &&
      (!query.marca || p.brand === query.marca) &&
      (query.min == null || (p.price_cents != null && p.price_cents >= query.min * 100)) &&
      (query.max == null || (p.price_cents != null && p.price_cents <= query.max * 100)) &&
      (!query.stock || p.stock_status === "in_stock") &&
      (!query.oferta || p.regular_price_cents != null) &&
      (!query.q || nameHasWords(p.name, query.q)),
  );
  list = [...list].sort(
    query.orden === "precio-asc"
      ? priceOrder(1)
      : query.orden === "precio-desc"
        ? priceOrder(-1)
        : query.orden === "nombre"
          ? (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
          : defaultOrder,
  );
  const from = (page - 1) * PAGE_SIZE;
  return {
    items: list.slice(from, from + PAGE_SIZE).map(toCard),
    total: list.length,
    page,
    pages: Math.ceil(list.length / PAGE_SIZE),
  };
}

export async function searchProducts(query: CatalogQuery) {
  if (SHOWCASE) return showcaseSearch(query);
  const db = createPublicClient();
  const page = query.pagina ?? 1;
  const from = (page - 1) * PAGE_SIZE;

  let categoryId: number | null = null;
  if (query.cat) {
    const { data } = await db.from("categories").select("id").eq("slug", query.cat).maybeSingle();
    if (!data) return { items: [] as ProductCard[], total: 0, page, pages: 0 };
    categoryId = data.id;
  }

  let req = db.from("products").select(CARD_COLUMNS, { count: "exact" }).eq("active", true);
  if (categoryId) req = req.eq("category_id", categoryId);
  if (query.marca) req = req.eq("brand", query.marca);
  if (query.min != null) req = req.gte("price_cents", query.min * 100);
  if (query.max != null) req = req.lte("price_cents", query.max * 100);
  if (query.stock) req = req.eq("stock_status", "in_stock");
  if (query.oferta) req = req.not("regular_price_cents", "is", null);
  if (query.q) {
    for (const word of query.q.split(/\s+/).filter(Boolean).slice(0, 6)) {
      req = req.ilike("name", likeTerm(word));
    }
  }

  switch (query.orden) {
    case "precio-asc":
      req = req.order("price_cents", { ascending: true, nullsFirst: false });
      break;
    case "precio-desc":
      req = req.order("price_cents", { ascending: false, nullsFirst: false });
      break;
    case "nombre":
      req = req.order("name", { ascending: true });
      break;
    default:
      req = req.order("featured", { ascending: false }).order("stock_status").order("id", { ascending: false });
  }

  const { data, count, error } = await req.range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(`No se pudo cargar el catálogo: ${error.message}`);
  const total = count ?? 0;
  return { items: (data ?? []) as unknown as ProductCard[], total, page, pages: Math.ceil(total / PAGE_SIZE) };
}

/** Sugerencias rápidas para el buscador del encabezado. */
export async function quickSearch(q: string) {
  if (SHOWCASE)
    return showcaseData()
      .products.filter((p) => nameHasWords(p.name, q))
      .sort((a, b) => Number(b.featured) - Number(a.featured))
      .slice(0, 8)
      .map(({ id, slug, name, price_cents, images, brand }) => ({ id, slug, name, price_cents, images, brand }));
  const db = createPublicClient();
  let req = db.from("products").select("id, slug, name, price_cents, images, brand").eq("active", true);
  for (const word of q.split(/\s+/).filter(Boolean).slice(0, 6)) req = req.ilike("name", likeTerm(word));
  const { data } = await req.order("featured", { ascending: false }).limit(8);
  return data ?? [];
}

export const getCategories = cache(async () => {
  if (SHOWCASE) {
    const d = showcaseData();
    return d.categories.map((c) => {
      const ps = d.products.filter((p) => p.category_id === c.id);
      const prices = ps.map((p) => p.price_cents).filter((x): x is number => x != null);
      return { slug: c.slug, name: c.name, sort_order: c.sort_order, total: ps.length, min_price: prices.length ? Math.min(...prices) : (null as unknown as number) };
    });
  }
  const { data, error } = await createPublicClient().rpc("category_counts");
  if (error) throw new Error(error.message);
  return data;
});

export async function getBrands(categorySlug?: string) {
  if (SHOWCASE) {
    const d = showcaseData();
    const cat = categorySlug ? d.categories.find((c) => c.slug === categorySlug) : null;
    const counts = new Map<string, number>();
    for (const p of d.products)
      if (p.brand && (!categorySlug || (cat && p.category_id === cat.id))) counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    return [...counts]
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
      .slice(0, 40)
      .map(([brand, total]) => ({ brand, total }));
  }
  const { data } = await createPublicClient().rpc("catalog_brands", { p_category_slug: categorySlug ?? undefined });
  return data ?? [];
}

export const getProduct = cache(async (slug: string) => {
  if (SHOWCASE) {
    const p = showcaseData().bySlug.get(slug);
    return p ? { ...p, category: categoryOf(p) } : null;
  }
  const db = createPublicClient();
  const { data } = await db
    .from("products")
    .select("*, category:categories(slug, name)")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  return data;
});

export async function getKitItems(kitId: number) {
  if (SHOWCASE) {
    const d = showcaseData();
    return d.kit_items
      .filter((k) => k.kit_id === kitId)
      .sort((a, b) => a.position - b.position)
      .map(({ id, name, quantity, unit_price_cents, position, product_id }) => {
        const p = product_id != null ? d.byId.get(product_id) : undefined;
        return { id, name, quantity, unit_price_cents, position, product: p ? { slug: p.slug, images: p.images, active: p.active } : null };
      });
  }
  const { data } = await createPublicClient()
    .from("kit_items")
    .select("id, name, quantity, unit_price_cents, position, product:products!kit_items_product_id_fkey(slug, images, active)")
    .eq("kit_id", kitId)
    .order("position");
  return data ?? [];
}

export async function getRelated(product: { id: number; category_id: number | null; brand: string | null }) {
  if (SHOWCASE)
    return showcaseData()
      .products.filter(
        (p) =>
          p.id !== product.id &&
          p.price_cents != null &&
          (!product.category_id || p.category_id === product.category_id) &&
          (!product.brand || p.brand === product.brand),
      )
      .slice(0, 8)
      .map(toCard);
  const db = createPublicClient();
  let req = db.from("products").select(CARD_COLUMNS).eq("active", true).neq("id", product.id).not("price_cents", "is", null);
  if (product.category_id) req = req.eq("category_id", product.category_id);
  if (product.brand) req = req.eq("brand", product.brand);
  const { data } = await req.limit(8);
  return (data ?? []) as unknown as ProductCard[];
}

export async function getFeatured(categorySlug: string, limit = 8) {
  if (SHOWCASE) {
    const d = showcaseData();
    const cat = d.categories.find((c) => c.slug === categorySlug);
    if (!cat) return [];
    return d.products
      .filter((p) => p.category_id === cat.id && p.price_cents != null)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.id - a.id)
      .slice(0, limit)
      .map(toCard);
  }
  const db = createPublicClient();
  const { data: cat } = await db.from("categories").select("id").eq("slug", categorySlug).maybeSingle();
  if (!cat) return [];
  const { data } = await db
    .from("products")
    .select(CARD_COLUMNS)
    .eq("active", true)
    .eq("category_id", cat.id)
    .not("price_cents", "is", null)
    .order("featured", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as ProductCard[];
}

/** Las cuatro piezas del recorrido "Del sol a tu enchufe", con precios reales del catálogo. */
export async function getStoryPieces() {
  if (SHOWCASE) {
    const pick = (pattern: string) => {
      const re = likeToRegex(pattern);
      const p = showcaseData()
        .products.filter((x) => re.test(x.name) && x.price_cents != null && x.stock_status === "in_stock")
        .sort(priceOrder(1))[0];
      return p ? { slug: p.slug, name: p.name, price_cents: p.price_cents, images: p.images, brand: p.brand } : null;
    };
    return {
      panel: pick("%JA Solar%bifacial%"),
      inverter: pick("%inversor h_brido%Deye%"),
      battery: pick("%bater_a%litio%Deye%"),
      kit: pick("%Kit solar h_brido Deye 5 kW%litio%"),
    };
  }
  const db = createPublicClient();
  const pick = async (pattern: string) => {
    const { data } = await db
      .from("products")
      .select("slug, name, price_cents, images, brand")
      .eq("active", true)
      .ilike("name", pattern)
      .not("price_cents", "is", null)
      .eq("stock_status", "in_stock")
      .order("price_cents", { ascending: true })
      .limit(1)
      .maybeSingle();
    return data;
  };
  const [panel, inverter, battery, kit] = await Promise.all([
    pick("%JA Solar%bifacial%"),
    pick("%inversor h_brido%Deye%"),
    pick("%bater_a%litio%Deye%"),
    pick("%Kit solar h_brido Deye 5 kW%litio%"),
  ]);
  return { panel, inverter, battery, kit };
}

export function productImage(images: string[] | null | undefined): string | null {
  return images && images.length ? images[0] : null;
}

/** Tarifas de instalación publicadas (productos "Instalación N paneles teja/chapa"). */
export async function getInstallPrices() {
  const { data } = SHOWCASE
    ? { data: showcaseData().products.filter((p) => /^(Instalación |Legalización|Puesta en marcha)/i.test(p.name)) }
    : await createPublicClient()
        .from("products")
        .select("slug, name, price_cents")
        .eq("active", true)
        .or("name.ilike.Instalación %,name.ilike.Legalización%,name.ilike.Puesta en marcha%");
  const teja: Record<number, { cents: number; slug: string }> = {};
  const chapa: Record<number, { cents: number; slug: string }> = {};
  let legalization: number | null = null;
  let startup: number | null = null;
  for (const p of data ?? []) {
    if (p.price_cents == null) continue;
    const m = p.name.match(/Instalación (\d+) paneles (teja|cubierta de chapa)/i);
    if (m) (m[2].toLowerCase() === "teja" ? teja : chapa)[Number(m[1])] = { cents: p.price_cents, slug: p.slug };
    else if (/^Legalización/i.test(p.name)) legalization = p.price_cents;
    else if (/^Puesta en marcha/i.test(p.name)) startup = p.price_cents;
  }
  return { prices: { teja, chapa }, legalization, startup };
}

export async function getServices() {
  if (SHOWCASE) {
    const d = showcaseData();
    const cat = d.categories.find((c) => c.slug === "servicios");
    if (!cat) return [];
    return d.products
      .filter((p) => p.category_id === cat.id)
      .sort(priceOrder(1))
      .map(({ id, slug, name, price_cents, short_description, images }) => ({ id, slug, name, price_cents, short_description, images }));
  }
  const db = createPublicClient();
  const { data: cat } = await db.from("categories").select("id").eq("slug", "servicios").maybeSingle();
  if (!cat) return [];
  const { data } = await db
    .from("products")
    .select("id, slug, name, price_cents, short_description, images")
    .eq("active", true)
    .eq("category_id", cat.id)
    .order("price_cents", { ascending: true, nullsFirst: false });
  return data ?? [];
}
