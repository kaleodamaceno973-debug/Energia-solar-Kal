import { z } from "zod";

// Variables públicas: se leen de forma estática para que Next las incruste en el cliente.
const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(10),
});

// En modo vitrina no hay Supabase: valores de relleno que nunca se usan para conectar.
const showcase = (process.env.NEXT_PUBLIC_SHOWCASE === "1" || !process.env.NEXT_PUBLIC_SUPABASE_URL);

export const publicEnv = publicSchema.parse({
  NEXT_PUBLIC_SITE_URL:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined),
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || (showcase ? "https://vitrina.invalid" : undefined),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || (showcase ? "sin-base-de-datos" : undefined),
});

export const siteUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
