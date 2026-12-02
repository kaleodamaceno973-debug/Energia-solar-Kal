/**
 * Prueba de extremo a extremo del flujo completo de la tienda.
 *
 *   npm run e2e
 *
 * Qué hace:
 *  1. Compila la app (next build) y la arranca en el puerto 3100 con un Stripe SIMULADO
 *     (scripts/fake-stripe.ts). Pon E2E_BUILD=0 para reutilizar la última compilación.
 *  2. Recorre con un navegador real (Playwright/Chromium) los pasos de cliente y de
 *     administrador, y comprueba en la base de datos y en Mailpit lo que debe pasar.
 *
 * Requisitos: Supabase local en marcha (npx supabase start) y `npm run seed` hecho.
 * Usa las variables de .env.local (claves locales del CLI de Supabase, admin del seed).
 */
import assert from "node:assert/strict";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { createClient } from "@supabase/supabase-js";
import { signedEvent, startFakeStripe } from "./fake-stripe";

const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE = `http://localhost:${PORT}`;
const STRIPE_PORT = 12111;
const WEBHOOK_SECRET = `whsec_e2e_${randomBytes(12).toString("hex")}`;
const MAILPIT = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

const appEnv = {
  ...process.env,
  NEXT_PUBLIC_SITE_URL: BASE,
  NEXT_IMAGE_UNOPTIMIZED: process.env.NEXT_IMAGE_UNOPTIMIZED ?? "1",
  STRIPE_SECRET_KEY: "sk_test_e2e_simulado",
  STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
  STRIPE_API_BASE: `http://127.0.0.1:${STRIPE_PORT}`,
  E2E_FAKE_STRIPE: "1",
  ADMIN_NOTIFY_EMAIL: "tienda@eltejado.test",
  NO_PROXY: `${process.env.NO_PROXY ?? ""},localhost,127.0.0.1`,
};

// ─── utilidades ──────────────────────────────────────────────────────────────

type Result = { name: string; ok: boolean; ms: number; error?: string };
const results: Result[] = [];

async function test(name: string, fn: () => Promise<void>) {
  const t = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t });
    console.log(`  ✓ ${name} (${Date.now() - t} ms)`);
  } catch (err) {
    const msg = (err as Error).message.split("\n").slice(0, 6).join("\n");
    results.push({ name, ok: false, ms: Date.now() - t, error: msg });
    console.log(`  ✗ ${name}\n    ${msg.replace(/\n/g, "\n    ")}`);
  }
}

async function waitFor<T>(fn: () => Promise<T | null | undefined | false>, what: string, timeout = 15000): Promise<T> {
  const end = Date.now() + timeout;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Tiempo agotado esperando: ${what}`);
    await new Promise((r) => setTimeout(r, 300));
  }
}

async function mailsTo(email: string) {
  const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`);
  if (!res.ok) return [];
  const json = (await res.json()) as { messages: { Subject: string }[] };
  return json.messages;
}

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    // Las fotos de producto se sirven desde eltejadosolar.com; sin red en CI pueden fallar.
    if (/Failed to load resource|ERR_|eltejadosolar\.com|net::/i.test(t)) return;
    errors.push(t);
  });
  return errors;
}

async function newPage(ctx: BrowserContext) {
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  // Cierra el aviso de cookies para que no tape botones.
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ets-cookies-v1", JSON.stringify({ choice: "necessary", at: new Date().toISOString() }));
    } catch {}
  });
  return page;
}

async function cheapestInStock(category = "baterias") {
  const { data: cat } = await db.from("categories").select("id").eq("slug", category).single();
  const { data } = await db
    .from("products")
    .select("id, slug, name, price_cents")
    .eq("category_id", cat!.id)
    .eq("active", true)
    .eq("stock_status", "in_stock")
    .not("price_cents", "is", null)
    .gt("price_cents", 5000)
    .order("price_cents")
    .limit(1)
    .single();
  return data!;
}

async function fillCheckout(page: Page, email: string) {
  await page.fill("#f-fullName", "Lucía Prueba Martínez");
  await page.fill("#f-email", email);
  await page.fill("#f-phone", "600 123 456");
  await page.fill("#f-address", "Calle del Sol 12, 2º B");
  await page.fill("#f-city", "Elche");
  await page.fill("#f-postalCode", "03203");
  await page.check("#f-acceptTerms");
}

async function login(page: Page, email: string, password: string) {
  await page.goto(`${BASE}/entrar`);
  await page.fill("#a-email", email);
  await page.fill("#a-password", password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/entrar"));
}

// ─── servidor ────────────────────────────────────────────────────────────────

async function startApp(): Promise<ChildProcess> {
  if (process.env.E2E_BUILD !== "0") {
    console.log("› next build (con Stripe simulado)…");
    const b = spawnSync("npx", ["next", "build"], { env: appEnv, stdio: "inherit" });
    if (b.status !== 0) throw new Error("La compilación ha fallado");
  }
  if (await fetch(BASE).catch(() => null)) throw new Error(`El puerto ${PORT} ya está en uso: cierra ese servidor antes de lanzar las pruebas.`);
  console.log(`› next start -p ${PORT}`);
  // Grupo de procesos propio para poder cerrar también el next-server hijo de npx.
  const child = spawn("npx", ["next", "start", "-p", String(PORT)], { env: appEnv, stdio: ["ignore", "pipe", "pipe"], detached: true });
  child.stderr?.on("data", (d) => process.env.E2E_VERBOSE && process.stderr.write(d));
  child.stdout?.on("data", (d) => process.env.E2E_VERBOSE && process.stdout.write(d));
  await waitFor(async () => (await fetch(BASE).catch(() => null))?.ok, "arranque de la app", 60000);
  return child;
}

// ─── pruebas ─────────────────────────────────────────────────────────────────

async function main() {
  const stripe = await startFakeStripe({ port: STRIPE_PORT, webhookUrl: `${BASE}/api/stripe/webhook`, webhookSecret: WEBHOOK_SECRET });
  const app = await startApp();
  const browser: Browser = await chromium.launch({
    executablePath: process.env.E2E_CHROMIUM || undefined,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });

  const customer = { email: `cliente+${Date.now()}@eltejado.test`, password: "Prueba-2026-ok" };
  const adminEmail = process.env.SEED_ADMIN_EMAIL!;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD!;
  const product = await cheapestInStock("baterias");
  let paidOrderId = "";

  console.log("\nPruebas:");
  const customerCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  try {
    await test("Inicio: carga sin errores de consola, hero 3D (o respaldo) y secciones", async () => {
      const page = await newPage(customerCtx);
      const errors = trackErrors(page);
      await page.goto(BASE, { waitUntil: "networkidle" });
      assert.match(await page.title(), /El Tejado Solar/);
      await page.locator("h1").first().waitFor();
      assert.ok((await page.locator("canvas").count()) > 0 || (await page.getByText(/sol/i).count()) > 0);
      for (let y = 0; y < 12; y++) await page.mouse.wheel(0, 900);
      await page.waitForTimeout(800);
      for (let y = 0; y < 12; y++) await page.mouse.wheel(0, -900);
      await page.waitForTimeout(500);
      assert.deepEqual(errors, []);
      await page.close();
    });

    await test("Tienda: filtro por categoría, búsqueda y estado vacío", async () => {
      const page = await newPage(customerCtx);
      await page.goto(`${BASE}/tienda?cat=baterias`);
      await page.getByRole("heading", { name: "Baterías", level: 1 }).waitFor();
      assert.ok((await page.locator("article").count()) >= 12);
      await page.getByPlaceholder("Busca por modelo, marca o potencia").fill("deye");
      await page.waitForURL(/q=deye/);
      await page.locator("article").first().waitFor();
      await page.goto(`${BASE}/tienda?q=zzzqqqxx`);
      await page.getByText("No hay productos con estos filtros").waitFor();
      await page.close();
    });

    await test("Ficha de producto: precio igual al de la base de datos y JSON-LD", async () => {
      const page = await newPage(customerCtx);
      await page.goto(`${BASE}/producto/${product.slug}`);
      const euros = (product.price_cents / 100).toLocaleString("es-ES", { minimumFractionDigits: 2 });
      await page.getByText(euros, { exact: false }).first().waitFor();
      const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
      assert.equal(JSON.parse(ld!).offers.price, (product.price_cents / 100).toFixed(2));
      await page.close();
    });

    await test("API de checkout: valida con Zod y calcula el precio en el servidor", async () => {
      const bad = await fetch(`${BASE}/api/checkout`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: [] }) });
      assert.equal(bad.status, 422);
      const body = {
        items: [{ productId: product.id, quantity: 2, priceCents: 1 }], // el precio enviado se ignora
        email: "api@eltejado.test",
        fullName: "Prueba API",
        phone: "600000000",
        address: "Calle Falsa 123",
        city: "Aspe",
        postalCode: "03680",
        acceptTerms: true,
      };
      const ok = await fetch(`${BASE}/api/checkout`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      assert.equal(ok.status, 200, await ok.clone().text());
      const { url } = (await ok.json()) as { url: string };
      const session = stripe.sessions.get(url.split("/").pop()!)!;
      const { data: order } = await db.from("orders").select("total_cents, subtotal_cents, status").eq("id", session.metadata.order_id).single();
      assert.equal(order!.subtotal_cents, product.price_cents * 2);
      assert.equal(session.amount_total, order!.total_cents);
      assert.equal(order!.status, "pending");
      const missing = await fetch(`${BASE}/api/checkout`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, items: [{ productId: 999999999, quantity: 1 }] }) });
      assert.equal(missing.status, 409);
    });

    await test("Webhook: rechaza firmas falsas e importes que no coinciden", async () => {
      const fake = await fetch(`${BASE}/api/stripe/webhook`, { method: "POST", headers: { "stripe-signature": "t=1,v1=deadbeef" }, body: "{}" });
      assert.equal(fake.status, 400);
      const { data: order } = await db.from("orders").select("id, total_cents").eq("email", "api@eltejado.test").order("created_at", { ascending: false }).limit(1).single();
      const { payload, header } = signedEvent(WEBHOOK_SECRET, "checkout.session.completed", {
        id: "cs_test_tampered",
        object: "checkout.session",
        payment_status: "paid",
        amount_total: 100, // 1 € en vez del total real
        metadata: { order_id: order!.id },
        payment_intent: "pi_test_tampered",
      });
      const res = await fetch(`${BASE}/api/stripe/webhook`, { method: "POST", headers: { "stripe-signature": header }, body: payload });
      assert.equal(res.status, 200);
      const { data: after } = await db.from("orders").select("status").eq("id", order!.id).single();
      assert.equal(after!.status, "pending");
    });

    await test("Registro de cliente con email y contraseña", async () => {
      const page = await newPage(customerCtx);
      await page.goto(`${BASE}/registro`);
      await page.fill("#a-fullName", "Lucía Prueba Martínez");
      await page.fill("#a-email", customer.email);
      await page.fill("#a-password", "corta");
      await page.fill("#a-confirm", "corta");
      await page.getByRole("button", { name: "Crear cuenta" }).click();
      await page.getByText("Usa al menos 8 caracteres").waitFor();
      await page.fill("#a-password", customer.password);
      await page.fill("#a-confirm", customer.password);
      await page.check('input[name="acceptPrivacy"]');
      await page.getByRole("button", { name: "Crear cuenta" }).click();
      await page.waitForURL(`${BASE}/cuenta`);
      await page.getByText("Aún no tienes pedidos").waitFor();
      await page.close();
    });

    await test("Compra completa: carrito → checkout → pago → webhook → confirmación + email", async () => {
      const page = await newPage(customerCtx);
      const errors = trackErrors(page);
      await page.goto(`${BASE}/producto/${product.slug}`);
      await page.getByRole("button", { name: "Añadir una unidad" }).click();
      await page.getByRole("button", { name: "Añadir al carrito" }).click();
      const drawer = page.getByRole("dialog", { name: "Tu carrito" });
      await drawer.waitFor();
      await drawer.getByRole("link", { name: "Finalizar compra" }).click();
      await page.waitForURL(`${BASE}/checkout`);
      // Los datos del perfil no están aún: se rellenan a mano y se prueba la validación.
      await page.fill("#f-postalCode", "123");
      await page.getByRole("button", { name: /^Pagar/ }).click();
      await page.getByText("El código postal tiene 5 cifras").waitFor();
      await fillCheckout(page, customer.email);
      await page.getByRole("button", { name: /^Pagar/ }).click();
      await page.waitForURL(/127\.0\.0\.1:12111\/pay\//);
      const shown = await page.locator("#importe").textContent();
      assert.equal(shown, `${((product.price_cents * 2 + (product.price_cents * 2 >= 100000 ? 0 : 1990)) / 100).toFixed(2)} €`);
      await page.click("#pagar");
      await page.waitForURL(/\/pedido\/[0-9a-f-]{36}\?session_id=/);
      await page.getByRole("heading", { name: "¡Gracias! Pedido confirmado" }).waitFor();
      paidOrderId = new URL(page.url()).pathname.split("/").pop()!;
      const { data: order } = await db.from("orders").select("status, total_cents, user_id, confirmation_sent_at").eq("id", paidOrderId).single();
      assert.equal(order!.status, "paid");
      assert.ok(order!.user_id, "el pedido debe quedar asociado al cliente");
      assert.ok(order!.confirmation_sent_at);
      const wa = await page.getByRole("link", { name: "Enviar resumen por WhatsApp" }).getAttribute("href");
      assert.match(wa!, /^https:\/\/wa\.me\/34668636637\?text=.*pedido/);
      // El carrito se vacía tras pagar.
      assert.equal(await page.evaluate(() => localStorage.getItem("ets-cart-v1")), "[]");
      const mails = await waitFor(async () => {
        const m = await mailsTo(customer.email);
        return m.length ? m : null;
      }, "email de confirmación en Mailpit");
      assert.match(mails[0].Subject, /confirmado/);
      assert.deepEqual(errors, []);
      await page.close();
    });

    await test("Webhook idempotente: un reintento de Stripe no duplica el email", async () => {
      const session = [...stripe.sessions.values()].find((s) => s.metadata.order_id === paidOrderId)!;
      await stripe.deliver("checkout.session.completed", session);
      await new Promise((r) => setTimeout(r, 1500));
      assert.equal((await mailsTo(customer.email)).length, 1);
    });

    await test("Página de pedido: confirma el pago consultando a Stripe si el webhook aún no llegó", async () => {
      const page = await newPage(customerCtx);
      await page.goto(`${BASE}/producto/${product.slug}`);
      await page.getByRole("button", { name: "Añadir al carrito" }).click();
      await page.getByRole("dialog", { name: "Tu carrito" }).getByRole("link", { name: "Finalizar compra" }).click();
      await page.waitForURL(`${BASE}/checkout`);
      // Ahora el formulario viene relleno desde el perfil? Aún no se guardó perfil: se rellena.
      await fillCheckout(page, customer.email);
      await page.getByRole("button", { name: /^Pagar/ }).click();
      await page.waitForURL(/\/pay\//);
      await page.click("#pagar-sin-webhook");
      await page.getByRole("heading", { name: "¡Gracias! Pedido confirmado" }).waitFor();
      await page.close();
    });

    await test("Pedido pendiente: cancelar en Stripe vuelve al checkout y el cliente lo anula desde su cuenta", async () => {
      const page = await newPage(customerCtx);
      await page.goto(`${BASE}/producto/${product.slug}`);
      await page.getByRole("button", { name: "Añadir al carrito" }).click();
      await page.getByRole("dialog", { name: "Tu carrito" }).getByRole("link", { name: "Finalizar compra" }).click();
      await fillCheckout(page, customer.email);
      await page.getByRole("button", { name: /^Pagar/ }).click();
      await page.waitForURL(/\/pay\//);
      await page.click("#cancelar");
      await page.waitForURL(/\/checkout\?cancelado=1/);
      await page.getByText("Has cancelado el pago").waitFor();
      await page.goto(`${BASE}/cuenta`);
      page.once("dialog", (d) => d.accept());
      await page.getByRole("button", { name: "Cancelar pedido" }).first().click();
      await page.getByText(/cancelado/).first().waitFor();
      const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("email", customer.email).eq("status", "pending");
      assert.equal(count, 0);
      await page.close();
    });

    await test("Perfil: editar datos con validación", async () => {
      const page = await newPage(customerCtx);
      await page.goto(`${BASE}/cuenta`);
      await page.fill("#p-postalCode", "12");
      await page.getByRole("button", { name: "Guardar cambios" }).click();
      await page.getByText("El código postal tiene 5 cifras").waitFor();
      await page.fill("#p-phone", "611222333");
      await page.fill("#p-address", "Calle del Sol 12");
      await page.fill("#p-city", "Elche");
      await page.fill("#p-postalCode", "03203");
      await page.getByRole("button", { name: "Guardar cambios" }).click();
      await page.getByText("Datos guardados").waitFor();
      await page.goto(`${BASE}/checkout`);
      assert.equal(await page.inputValue("#f-city"), "Elche");
      await page.close();
    });

    await test("Rutas protegidas: invitado → /entrar, cliente sin rol → fuera de /admin", async () => {
      const anon = await browser.newContext();
      const p = await newPage(anon);
      await p.goto(`${BASE}/cuenta`);
      assert.match(p.url(), /\/entrar\?next=%2Fcuenta/);
      await p.goto(`${BASE}/admin/productos`);
      assert.match(p.url(), /\/entrar\?next=/);
      await anon.close();
      const page = await newPage(customerCtx);
      await page.goto(`${BASE}/admin`);
      assert.equal(new URL(page.url()).pathname, "/cuenta");
      await page.close();
    });

    const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

    await test("Admin: panel con ingresos, gráfico y pedidos de hoy", async () => {
      const page = await newPage(adminCtx);
      await login(page, adminEmail, adminPassword);
      await page.goto(`${BASE}/admin`);
      await page.getByRole("heading", { name: "Resumen" }).waitFor();
      const ventas = await page.locator("dl > div").first().textContent();
      assert.ok(!/0,00\s*€/.test(ventas ?? ""), `ventas 30 días: ${ventas}`);
      assert.ok((await page.locator(".recharts-surface").count()) > 0, "falta el gráfico");
      await page.close();
    });

    await test("Admin cambia el estado → el cliente lo ve en tiempo real y recibe email", async () => {
      const cust = await newPage(customerCtx);
      await cust.goto(`${BASE}/cuenta`);
      await cust.getByText("Estado en directo").waitFor();
      const admin = await newPage(adminCtx);
      await admin.goto(`${BASE}/admin/pedidos/${paidOrderId}`);
      await admin.fill(`#note-${paidOrderId}`, "Seguimiento SEUR 0001234");
      await admin.selectOption(`#st-${paidOrderId}`, "shipped");
      await admin.getByText("Estado: Enviado").waitFor();
      // Sin recargar: llega por Supabase Realtime.
      await cust.getByText(/Pedido nº \d+: Enviado/).waitFor({ timeout: 15000 });
      await waitFor(async () => (await mailsTo(customer.email)).find((m) => /enviado/i.test(m.Subject)), "email de envío");
      await admin.reload();
      await admin.getByText("Seguimiento SEUR 0001234").waitFor();
      await cust.close();
      await admin.close();
    });

    await test("Admin: filtro de pedidos por estado y búsqueda", async () => {
      const page = await newPage(adminCtx);
      await page.goto(`${BASE}/admin/pedidos?estado=shipped`);
      await page.locator("tbody tr").first().waitFor();
      const states = await page.locator("tbody select").evaluateAll((els) => els.map((e) => (e as HTMLSelectElement).value));
      assert.ok(states.length > 0 && states.every((s) => s === "shipped"));
      await page.goto(`${BASE}/admin/pedidos?q=${encodeURIComponent(customer.email)}`);
      assert.ok((await page.locator("tbody tr").count()) >= 3);
      await page.close();
    });

    await test("Admin: crear producto con imagen subida, verlo en la tienda y eliminarlo", async () => {
      const page = await newPage(adminCtx);
      await page.goto(`${BASE}/admin/productos/nuevo`);
      const name = `Panel de prueba E2E ${Date.now()}`;
      await page.fill("#pf-name", name);
      await page.selectOption("#pf-categoryId", { label: "Paneles solares" });
      await page.fill("#pf-brand", "Marca E2E");
      await page.fill("#pf-price", "123,45");
      await page.fill("#pf-regularPrice", "100");
      await page.getByRole("button", { name: "Crear producto" }).click();
      await page.getByText("El precio anterior debe ser mayor que el actual").waitFor();
      await page.fill("#pf-regularPrice", "150");
      // PNG de 1×1 px generado al vuelo.
      const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
      await page.locator('input[type="file"]').setInputFiles({ name: "panel.png", mimeType: "image/png", buffer: png });
      await page.getByText("Imagen subida").waitFor();
      await page.getByRole("button", { name: "Crear producto" }).click();
      await page.waitForURL(/\/admin\/productos\/\d+$/);
      const id = Number(page.url().split("/").pop());
      const { data: p } = await db.from("products").select("slug, price_cents, images").eq("id", id).single();
      assert.equal(p!.price_cents, 12345);
      assert.match(p!.images[0], /\/storage\/v1\/object\/public\/media\/products\//);
      const pub = await newPage(adminCtx);
      await pub.goto(`${BASE}/producto/${p!.slug}`);
      await pub.getByRole("heading", { name, level: 1 }).waitFor();
      await pub.close();
      page.once("dialog", (d) => d.accept());
      await page.getByRole("button", { name: "Eliminar producto" }).click();
      await page.waitForURL(`${BASE}/admin/productos`);
      const { count } = await db.from("products").select("id", { count: "exact", head: true }).eq("id", id);
      assert.equal(count, 0);
      await page.close();
    });

    await test("Admin: editar el texto del anuncio se publica en la web", async () => {
      const page = await newPage(adminCtx);
      await page.goto(`${BASE}/admin/contenido`);
      const original = await page.inputValue("#announcement-text");
      const text = `Anuncio de prueba ${Date.now()}`;
      await page.fill("#announcement-text", text);
      await page.locator('form[aria-labelledby="sec-announcement"]').getByRole("button", { name: "Guardar" }).click();
      await page.getByText("Guardado.").first().waitFor();
      const home = await newPage(customerCtx);
      await home.goto(`${BASE}/tienda`);
      await home.getByText(text).waitFor();
      await home.close();
      await page.fill("#announcement-text", original);
      await page.locator('form[aria-labelledby="sec-announcement"]').getByRole("button", { name: "Guardar" }).click();
      await page.getByText("Guardado.").first().waitFor();
      await page.close();
    });

    await adminCtx.close();

    await test("Contacto: validación y envío guardado en la base de datos", async () => {
      const page = await newPage(customerCtx);
      await page.goto(`${BASE}/contacto`);
      await page.getByRole("button", { name: "Enviar mensaje" }).click();
      await page.getByText("Escribe tu nombre").waitFor();
      const marker = `Mensaje E2E ${Date.now()}: tejado de teja de 40 m².`;
      await page.fill("#c-name", "Lucía");
      await page.fill("#c-email", customer.email);
      await page.fill("#c-message", marker);
      await page.check("#c-acceptPrivacy");
      await page.getByRole("button", { name: "Enviar mensaje" }).click();
      await page.getByText("Mensaje enviado").waitFor();
      const { count } = await db.from("contact_messages").select("id", { count: "exact", head: true }).eq("message", marker);
      assert.equal(count, 1);
      await page.close();
    });

    await test("404 y robots: página propia y noindex en modo propuesta", async () => {
      const res = await fetch(`${BASE}/esto-no-existe`);
      assert.equal(res.status, 404);
      assert.match(await res.text(), /se ha quedado a la sombra/);
      const robots = await (await fetch(`${BASE}/robots.txt`)).text();
      assert.match(robots, /Disallow: \//);
    });

    await test("iPhone 390×844: sin scroll horizontal en las páginas clave", async () => {
      const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await newPage(mobile);
      for (const path of ["/", "/tienda", `/producto/${product.slug}`, "/checkout", "/instalacion", "/contacto", "/entrar"]) {
        await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
        const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        assert.ok(sw <= iw, `${path}: scrollWidth ${sw} > ${iw}`);
      }
      await mobile.close();
    });
  } finally {
    await customerCtx.close().catch(() => {});
    await browser.close();
    await stripe.close();
    try {
      process.kill(-app.pid!, "SIGTERM");
    } catch {
      app.kill("SIGTERM");
    }
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} pruebas superadas`);
  if (process.env.E2E_REPORT) {
    const fs = await import("node:fs");
    fs.writeFileSync(process.env.E2E_REPORT, JSON.stringify(results, null, 2));
  }
  process.exit(failed.length ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
