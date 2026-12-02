"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Json } from "@/types/database";
import { requireAdmin } from "@/lib/auth/require-admin";
import { fieldErrors } from "@/lib/validation";

const text = (max: number, min = 1) => z.string().trim().min(min, "Obligatorio").max(max);
const href = z.string().trim().regex(/^(\/[^\s]*|https:\/\/[^\s]+)$/, "Usa una ruta interna (/tienda) o una URL https");
const image = z.string().trim().max(500).regex(/^(\/[^\s]*|https:\/\/[^\s]+)?$/, "Ruta o URL https");

const SCHEMAS = {
  announcement: z.object({ text: text(160), visible: z.boolean() }),
  hero: z.object({ title: text(90), subtitle: text(260), primaryCta: text(40), secondaryCta: text(40), image }),
  story: z.object({ title: text(90), intro: text(300) }),
  promoBanner: z.object({ title: text(80), text: text(240), cta: text(40), href, image, visible: z.boolean() }),
  stats: z.object({ reviews: z.coerce.number().int().min(0), products: z.coerce.number().int().min(0), brands: z.coerce.number().int().min(0), years: z.coerce.number().int().min(0) }),
  contact: z.object({
    phone: text(30),
    phone2: z.string().trim().max(30),
    whatsapp: z.string().trim().regex(/^\d{9,15}$/, "Solo números con prefijo, p. ej. 34668636637"),
    email: z.email("Email no válido"),
    address: text(160),
    hours: text(160),
  }),
  faq: z.array(z.object({ q: text(200), a: text(1200) })).max(20),
  testimonials: z.array(z.object({ name: text(80), text: text(600) })).max(20),
} as const;

export type ContentKey = keyof typeof SCHEMAS;

export async function saveContent(key: ContentKey, value: unknown): Promise<{ ok: boolean; errors?: Record<string, string> }> {
  const { db } = await requireAdmin();
  const schema = SCHEMAS[key];
  if (!schema) return { ok: false, errors: { _form: "Sección desconocida" } };
  const parsed = schema.safeParse(value);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  const { error } = await db.from("site_content").upsert({ key, value: parsed.data as NonNullable<Json> });
  if (error) return { ok: false, errors: { _form: "No se ha podido guardar" } };
  revalidatePath("/", "layout");
  return { ok: true };
}
