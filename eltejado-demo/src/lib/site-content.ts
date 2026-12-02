import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import { SHOWCASE } from "@/lib/showcase";
import { DEFAULT_SITE_CONTENT, type SiteContent } from "@/lib/site-content-defaults";

/** Textos del sitio: lo guardado por el admin, completado con los valores por defecto. */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  if (SHOWCASE) return DEFAULT_SITE_CONTENT;
  const { data, error } = await createPublicClient().from("site_content").select("key, value");
  if (error || !data) return DEFAULT_SITE_CONTENT;
  const merged = { ...DEFAULT_SITE_CONTENT } as Record<string, unknown>;
  for (const row of data) {
    const fallback = (DEFAULT_SITE_CONTENT as Record<string, unknown>)[row.key];
    if (fallback === undefined) continue;
    merged[row.key] =
      Array.isArray(fallback) || typeof row.value !== "object" || row.value === null
        ? row.value
        : { ...(fallback as object), ...(row.value as object) };
  }
  return merged as SiteContent;
});
