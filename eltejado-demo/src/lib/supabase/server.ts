import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";
import { serverEnv } from "@/lib/server-env";
import type { Database } from "@/types/database";
import { SHOWCASE } from "@/lib/showcase";

/** Cliente con la sesión del usuario (respeta RLS). Uno por petición. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Llamado desde un Server Component: el proxy ya refresca la sesión.
          }
        },
      },
    },
  );
}

/** Cliente anónimo sin cookies: para datos públicos cacheables (catálogo). */
export function createPublicClient() {
  return createPlainClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

/** Cliente con la clave secreta: SOLO en el servidor, salta RLS. */
export function createAdminClient() {
  return createPlainClient<Database>(publicEnv.NEXT_PUBLIC_SUPABASE_URL, serverEnv().SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type SessionInfo = {
  userId: string;
  email: string;
  role: "customer" | "admin";
  fullName: string | null;
} | null;

/** Usuario actual verificado contra Supabase Auth (no solo la cookie). */
export const getSession = cache(async (): Promise<SessionInfo> => {
  if (SHOWCASE) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", data.user.id)
    .maybeSingle();
  return {
    userId: data.user.id,
    email: data.user.email ?? "",
    role: profile?.role === "admin" ? "admin" : "customer",
    fullName: profile?.full_name ?? null,
  };
});
