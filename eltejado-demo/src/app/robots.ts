import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  // Mientras sea una propuesta, no se indexa nada.
  if (process.env.NEXT_PUBLIC_CONCEPT_MODE !== "false") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/cuenta", "/checkout", "/pedido", "/api"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
