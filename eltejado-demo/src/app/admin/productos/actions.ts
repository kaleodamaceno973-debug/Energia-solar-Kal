"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require-admin";
import { fieldErrors, productFormSchema, type ProductFormInput } from "@/lib/validation";

export type SaveResult = { ok: true; id: number; slug: string } | { ok: false; error: string; errors?: Record<string, string> };

const blankToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

export async function saveProduct(id: number | null, input: ProductFormInput): Promise<SaveResult> {
  const { db } = await requireAdmin();
  const parsed = productFormSchema.safeParse({ ...input, price: blankToUndefined(input.price), regularPrice: blankToUndefined(input.regularPrice) });
  if (!parsed.success) return { ok: false, error: "Revisa los campos marcados", errors: fieldErrors(parsed.error) };
  const v = parsed.data;
  const toCents = (n: number | "" | undefined) => (typeof n === "number" ? Math.round(n * 100) : null);

  const row = {
    name: v.name,
    slug: v.slug,
    sku: v.sku || null,
    brand: v.brand || null,
    category_id: v.categoryId,
    price_cents: toCents(v.price),
    regular_price_cents: toCents(v.regularPrice),
    stock_status: v.stockStatus,
    short_description: v.shortDescription || null,
    description: v.description || null,
    images: v.images,
    active: v.active,
    featured: v.featured,
  };

  const res = id ? await db.from("products").update(row).eq("id", id).select("id, slug").single() : await db.from("products").insert(row).select("id, slug").single();
  if (res.error) {
    if (res.error.code === "23505") return { ok: false, error: "Ya existe un producto con esa URL", errors: { slug: "Esta URL ya está en uso" } };
    return { ok: false, error: "No se ha podido guardar el producto" };
  }
  revalidatePath("/", "layout");
  return { ok: true, id: res.data.id, slug: res.data.slug };
}

export async function toggleActive(id: number, active: boolean) {
  const { db } = await requireAdmin();
  if (!z.number().int().positive().safeParse(id).success) return { ok: false };
  const { error } = await db.from("products").update({ active }).eq("id", id);
  revalidatePath("/", "layout");
  return { ok: !error };
}

export async function deleteProduct(id: number): Promise<{ ok: boolean; error?: string }> {
  const { db } = await requireAdmin();
  if (!z.number().int().positive().safeParse(id).success) return { ok: false, error: "Producto no válido" };
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) return { ok: false, error: "No se ha podido eliminar" };
  revalidatePath("/", "layout");
  return { ok: true };
}
