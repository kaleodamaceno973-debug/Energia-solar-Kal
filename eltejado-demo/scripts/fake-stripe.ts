/**
 * Stripe simulado para las pruebas E2E (sin red ni claves reales).
 *
 * Implementa lo mínimo que usa la tienda:
 *   POST /v1/checkout/sessions      → crea la sesión (mismo formato que Stripe)
 *   GET  /v1/checkout/sessions/:id  → la devuelve
 *   GET  /pay/:id                   → página de pago "alojada" (simulada)
 *   POST /pay/:id                   → marca como pagada, envía el webhook FIRMADO y redirige a success_url
 *
 * La firma del webhook se genera con la librería oficial de Stripe, así que la
 * ruta /api/stripe/webhook verifica exactamente igual que con Stripe real.
 */
import http from "node:http";
import { randomBytes } from "node:crypto";
import Stripe from "stripe";

export type FakeSession = {
  id: string;
  object: "checkout.session";
  amount_total: number;
  currency: "eur";
  client_reference_id: string | null;
  customer_email: string | null;
  metadata: Record<string, string>;
  payment_intent: string | null;
  payment_status: "paid" | "unpaid";
  status: "open" | "complete" | "expired";
  success_url: string;
  cancel_url: string;
  url: string;
};

const stripeLib = new Stripe("sk_test_fake_for_signing_only");

export function signedEvent(secret: string, type: string, object: unknown) {
  const payload = JSON.stringify({
    id: `evt_${randomBytes(8).toString("hex")}`,
    object: "event",
    api_version: "2026-11-18.endive",
    created: Math.floor(Date.now() / 1000),
    type,
    data: { object },
  });
  const header = stripeLib.webhooks.generateTestHeaderString({ payload, secret });
  return { payload, header };
}

export async function startFakeStripe(opts: { port: number; webhookUrl: string; webhookSecret: string }) {
  const sessions = new Map<string, FakeSession>();
  const base = `http://127.0.0.1:${opts.port}`;

  const deliver = async (type: string, s: FakeSession) => {
    const { payload, header } = signedEvent(opts.webhookSecret, type, s);
    const res = await fetch(opts.webhookUrl, { method: "POST", headers: { "content-type": "application/json", "stripe-signature": header }, body: payload });
    if (!res.ok) throw new Error(`webhook ${type} → ${res.status} ${await res.text()}`);
  };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", base);
    const body = await new Promise<string>((r) => {
      let b = "";
      req.on("data", (c) => (b += c));
      req.on("end", () => r(b));
    });
    const json = (code: number, data: unknown) => {
      res.writeHead(code, { "content-type": "application/json" });
      res.end(JSON.stringify(data));
    };

    try {
      if (req.method === "POST" && url.pathname === "/v1/checkout/sessions") {
        if (!req.headers.authorization?.startsWith("Bearer sk_test_")) return json(401, { error: { message: "Invalid API Key" } });
        const f = new URLSearchParams(body);
        let total = 0;
        for (let i = 0; f.has(`line_items[${i}][quantity]`); i++) {
          total += Number(f.get(`line_items[${i}][quantity]`)) * Number(f.get(`line_items[${i}][price_data][unit_amount]`));
        }
        const metadata: Record<string, string> = {};
        for (const [k, v] of f) {
          const m = k.match(/^metadata\[(.+)\]$/);
          if (m) metadata[m[1]] = v;
        }
        const id = `cs_test_${randomBytes(12).toString("hex")}`;
        const s: FakeSession = {
          id,
          object: "checkout.session",
          amount_total: total,
          currency: "eur",
          client_reference_id: f.get("client_reference_id"),
          customer_email: f.get("customer_email"),
          metadata,
          payment_intent: null,
          payment_status: "unpaid",
          status: "open",
          success_url: (f.get("success_url") ?? "").replace("{CHECKOUT_SESSION_ID}", id),
          cancel_url: f.get("cancel_url") ?? "",
          url: `${base}/pay/${id}`,
        };
        sessions.set(id, s);
        return json(200, s);
      }

      const get = url.pathname.match(/^\/v1\/checkout\/sessions\/([\w]+)$/);
      if (req.method === "GET" && get) {
        const s = sessions.get(get[1]);
        return s ? json(200, s) : json(404, { error: { message: "No such checkout.session" } });
      }

      const pay = url.pathname.match(/^\/pay\/([\w]+)$/);
      if (pay) {
        const s = sessions.get(pay[1]);
        if (!s) return json(404, { error: "not found" });
        if (req.method === "GET") {
          res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
          res.end(`<!doctype html><html lang="es"><meta name="viewport" content="width=device-width"><title>Stripe simulado</title>
<body style="font-family:system-ui;padding:32px;max-width:480px;margin:auto">
<h1>Pago de prueba (Stripe simulado)</h1><p>Importe: <strong id="importe">${(s.amount_total / 100).toFixed(2)} €</strong></p>
<form method="post"><button id="pagar" style="font-size:18px;padding:12px 24px">Pagar</button></form>
<form method="post" action="?sinwebhook=1"><button id="pagar-sin-webhook">Pagar (sin webhook)</button></form>
<p><a id="cancelar" href="${s.cancel_url}">Cancelar y volver a la tienda</a></p></body></html>`);
          return;
        }
        s.payment_status = "paid";
        s.status = "complete";
        s.payment_intent = `pi_test_${randomBytes(8).toString("hex")}`;
        if (url.searchParams.get("sinwebhook") !== "1") await deliver("checkout.session.completed", s);
        res.writeHead(303, { location: s.success_url });
        res.end();
        return;
      }
      json(404, { error: { message: `Unhandled ${req.method} ${url.pathname}` } });
    } catch (err) {
      json(500, { error: { message: (err as Error).message } });
    }
  });

  await new Promise<void>((r) => server.listen(opts.port, "127.0.0.1", r));
  return { base, sessions, deliver, close: () => new Promise<void>((r) => server.close(() => r())) };
}
