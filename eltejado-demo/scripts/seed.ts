/**
 * Carga el catálogo (data/catalog.json), los textos editables y un usuario admin de prueba.
 *
 *   npm run seed
 *
 * Necesita en el entorno: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY,
 * SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD (ver README).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { DEFAULT_SITE_CONTENT } from "../src/lib/site-content-defaults";

type KitItem = { name: string; source_id: number | null; qty: number; unit_price_cents: number | null };
type CatalogProduct = {
  source_id: number;
  slug: string;
  name: string;
  sku: string | null;
  brand: string | null;
  category: string;
  tags: string[];
  short_description: string | null;
  description: string | null;
  price_cents: number | null;
  regular_price_cents: number | null;
  stock_status: "in_stock" | "backorder" | "out_of_stock";
  is_kit: boolean;
  images: string[];
  kit_items: KitItem[];
};
type Catalog = {
  categories: { slug: string; name: string; sort_order: number }[];
  products: CatalogProduct[];
};

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Falta la variable de entorno ${name}. Revisa .env.local (ver README).`);
    process.exit(1);
  }
  return value;
}

const FEATURED_SOURCE_IDS = new Set<number>();

async function main() {
  const url = required("NEXT_PUBLIC_SUPABASE_URL");
  const secret = required("SUPABASE_SECRET_KEY");
  const adminEmail = required("SEED_ADMIN_EMAIL");
  const adminPassword = required("SEED_ADMIN_PASSWORD");

  const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const catalog = JSON.parse(readFileSync(join(process.cwd(), "data", "catalog.json"), "utf8")) as Catalog;

  // 1. Categorías
  const { data: cats, error: catErr } = await db
    .from("categories")
    .upsert(catalog.categories, { onConflict: "slug" })
    .select("id, slug");
  if (catErr) throw catErr;
  const catId = new Map(cats.map((c) => [c.slug, c.id as number]));
  console.log(`✓ ${cats.length} categorías`);

  // 2. Productos destacados: los más vendidos/visibles de cada familia principal
  for (const slug of ["kits-solares", "inversores", "baterias", "paneles-solares"]) {
    catalog.products
      .filter((p) => p.category === slug && p.price_cents && p.images.length && p.stock_status === "in_stock")
      .slice(0, 6)
      .forEach((p) => FEATURED_SOURCE_IDS.add(p.source_id));
  }

  // 3. Productos (en lotes)
  const idBySource = new Map<number, number>();
  const BATCH = 200;
  for (let i = 0; i < catalog.products.length; i += BATCH) {
    const rows = catalog.products.slice(i, i + BATCH).map((p) => ({
      source_id: p.source_id,
      slug: p.slug,
      name: p.name,
      sku: p.sku,
      brand: p.brand,
      category_id: catId.get(p.category) ?? null,
      tags: p.tags,
      short_description: p.short_description,
      description: p.description,
      price_cents: p.price_cents,
      regular_price_cents: p.regular_price_cents,
      stock_status: p.stock_status,
      is_kit: p.is_kit,
      images: p.images,
      featured: FEATURED_SOURCE_IDS.has(p.source_id),
      active: true,
    }));
    const { data, error } = await db.from("products").upsert(rows, { onConflict: "source_id" }).select("id, source_id");
    if (error) throw error;
    data.forEach((r) => idBySource.set(r.source_id as number, r.id as number));
    process.stdout.write(`\r✓ productos ${Math.min(i + BATCH, catalog.products.length)}/${catalog.products.length}`);
  }
  console.log();

  // 4. Piezas de los kits
  const kitIds = catalog.products.filter((p) => p.kit_items.length).map((p) => idBySource.get(p.source_id)!);
  for (let i = 0; i < kitIds.length; i += 200) {
    const { error } = await db.from("kit_items").delete().in("kit_id", kitIds.slice(i, i + 200));
    if (error) throw error;
  }
  const kitRows = catalog.products.flatMap((p) =>
    p.kit_items.map((item, position) => ({
      kit_id: idBySource.get(p.source_id)!,
      product_id: item.source_id ? (idBySource.get(item.source_id) ?? null) : null,
      name: item.name,
      quantity: Math.max(1, item.qty),
      unit_price_cents: item.unit_price_cents,
      position,
    })),
  );
  for (let i = 0; i < kitRows.length; i += 500) {
    const { error } = await db.from("kit_items").insert(kitRows.slice(i, i + 500));
    if (error) throw error;
  }
  console.log(`✓ ${kitRows.length} piezas en ${kitIds.length} kits`);

  // 5. Textos editables (solo si no existen, para no pisar cambios del admin)
  const { data: existing } = await db.from("site_content").select("key");
  const have = new Set((existing ?? []).map((r) => r.key));
  const missing = Object.entries(DEFAULT_SITE_CONTENT)
    .filter(([key]) => !have.has(key))
    .map(([key, value]) => ({ key, value }));
  if (missing.length) {
    const { error } = await db.from("site_content").insert(missing);
    if (error) throw error;
  }
  console.log(`✓ textos del sitio (${missing.length} nuevos)`);

  // 6. Usuario admin de prueba
  const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
  let admin = list?.users.find((u) => u.email?.toLowerCase() === adminEmail.toLowerCase());
  if (!admin) {
    const { data, error } = await db.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { full_name: "Administración El Tejado Solar" },
    });
    if (error) throw error;
    admin = data.user;
  }
  const { error: roleErr } = await db.from("profiles").update({ role: "admin" }).eq("id", admin.id);
  if (roleErr) throw roleErr;
  console.log(`✓ admin listo: ${adminEmail}`);
}

main().catch((err) => {
  console.error("\n✗ Error en el seed:", err.message ?? err);
  process.exit(1);
});
