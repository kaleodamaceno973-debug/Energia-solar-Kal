import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import { SHOWCASE, showcaseData } from "@/lib/showcase";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = SHOWCASE ? null : createPublicClient();
  const [{ data: products }, { data: categories }] = db
    ? await Promise.all([db.from("products").select("slug, updated_at").eq("active", true).limit(5000), db.from("categories").select("slug")])
    : [{ data: showcaseData().products }, { data: showcaseData().categories }];
  const pages = ["", "/tienda", "/instalacion", "/sobre-nosotros", "/contacto", "/privacidad", "/terminos", "/cookies"].map((p) => ({
    url: `${siteUrl}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.6,
  }));
  return [
    ...pages,
    ...(categories ?? []).map((c) => ({ url: `${siteUrl}/tienda?cat=${c.slug}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...(products ?? []).map((p) => ({ url: `${siteUrl}/producto/${p.slug}`, lastModified: p.updated_at, priority: 0.5 })),
  ];
}
