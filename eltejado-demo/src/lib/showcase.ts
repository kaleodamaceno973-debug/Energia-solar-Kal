import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Database } from "@/types/database";

/**
 * Modo vitrina (NEXT_PUBLIC_SHOWCASE=1): la tienda se sirve desde data/showcase.json,
 * sin base de datos. Sirve para enseñar la web con un enlace; cuenta, pago y admin
 * necesitan Supabase y quedan fuera.
 */
export const SHOWCASE = (process.env.NEXT_PUBLIC_SHOWCASE === "1" || !process.env.NEXT_PUBLIC_SUPABASE_URL);

type Product = Database["public"]["Tables"]["products"]["Row"];
type Category = { id: number; slug: string; name: string; sort_order: number };
type KitItem = {
  id: number;
  kit_id: number;
  product_id: number | null;
  name: string;
  quantity: number;
  unit_price_cents: number | null;
  position: number;
};
type Data = { categories: Category[]; products: Product[]; kit_items: KitItem[] };

let data: (Data & { byId: Map<number, Product>; bySlug: Map<string, Product>; catById: Map<number, Category> }) | null = null;

export function showcaseData() {
  if (!data) {
    const raw = JSON.parse(readFileSync(path.join(process.cwd(), "data/showcase.json"), "utf8")) as Data;
    data = {
      ...raw,
      byId: new Map(raw.products.map((p) => [p.id, p])),
      bySlug: new Map(raw.products.map((p) => [p.slug, p])),
      catById: new Map(raw.categories.map((c) => [c.id, c])),
    };
  }
  return data;
}

/** Equivalente a ILIKE de Postgres: % = cualquier cosa, _ = un carácter, sin distinguir mayúsculas. */
export function likeToRegex(pattern: string) {
  const re = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".");
  return new RegExp(`^${re}$`, "is");
}

/** Minúsculas y sin tildes: "bateria" encuentra "Batería". */
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function nameHasWords(name: string, q: string) {
  const n = fold(name);
  return q
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6)
    .every((w) => n.includes(fold(w)));
}

export function categoryOf(p: Product) {
  const c = p.category_id != null ? showcaseData().catById.get(p.category_id) : undefined;
  return c ? { slug: c.slug, name: c.name } : null;
}

/** Orden por defecto de la tienda: destacados, en stock, más nuevos. */
export function defaultOrder(a: Product, b: Product) {
  if (a.featured !== b.featured) return a.featured ? -1 : 1;
  if (a.stock_status !== b.stock_status) return a.stock_status < b.stock_status ? -1 : 1;
  return b.id - a.id;
}

/** Precio ascendente/descendente con los "sin precio" al final. */
export function priceOrder(dir: 1 | -1) {
  return (a: Product, b: Product) => {
    if (a.price_cents == null) return b.price_cents == null ? 0 : 1;
    if (b.price_cents == null) return -1;
    return (a.price_cents - b.price_cents) * dir;
  };
}
