import "server-only";
import Stripe from "stripe";
import { serverEnv } from "@/lib/server-env";

let client: Stripe | null = null;

/** Devuelve el cliente de Stripe o null si no hay clave configurada. */
export function getStripe(): Stripe | null {
  const key = serverEnv().STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!key.startsWith("sk_test_") && process.env.ALLOW_LIVE_PAYMENTS !== "true") {
    // Proyecto de demostración: nunca cobrar de verdad por accidente.
    throw new Error("Solo se admiten claves de prueba de Stripe (sk_test_…) en esta demo.");
  }
  // STRIPE_API_BASE solo sirve para las pruebas automáticas (npm run e2e) contra un Stripe simulado local.
  // Exige además E2E_FAKE_STRIPE=1 y nunca se activa en Vercel.
  const fake = process.env.STRIPE_API_BASE && process.env.E2E_FAKE_STRIPE === "1" && !process.env.VERCEL;
  const base = fake ? new URL(process.env.STRIPE_API_BASE!) : null;
  client ??= new Stripe(key, {
    appInfo: { name: "El Tejado Solar (demo)" },
    ...(base ? { host: base.hostname, port: Number(base.port), protocol: base.protocol.replace(":", "") as "http" | "https" } : {}),
  });
  return client;
}
