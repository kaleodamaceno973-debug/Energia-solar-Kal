import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, MessageCircle, XCircle } from "lucide-react";
import { createAdminClient, getSession } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";
import { markOrderPaid } from "@/lib/orders";
import { getSiteContent } from "@/lib/site-content";
import { orderWhatsAppLink } from "@/lib/whatsapp";
import { formatEUR } from "@/lib/money";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/validation";
import { OrderSuccessEffects } from "@/components/shop/order-success-effects";

export const metadata: Metadata = { title: "Tu pedido", robots: { index: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function OrderPage({ params, searchParams }: PageProps<"/pedido/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : null;
  if (!UUID.test(id)) notFound();

  const db = createAdminClient();
  const { data: order } = await db.from("orders").select("*").eq("id", id).maybeSingle();
  if (!order) notFound();

  // Acceso: el enlace de Stripe (session_id), el dueño del pedido o un administrador.
  const session = await getSession();
  const allowed =
    (sessionId && order.stripe_session_id && sessionId === order.stripe_session_id) ||
    (session && (session.userId === order.user_id || session.role === "admin"));
  if (!allowed) notFound();

  let status = order.status as OrderStatus;

  // Si volvemos de Stripe antes que el webhook, confirmamos el pago consultando a Stripe en el servidor.
  if (status === "pending" && sessionId) {
    try {
      const stripe = getStripe();
      const cs = stripe ? await stripe.checkout.sessions.retrieve(sessionId) : null;
      if (cs && cs.payment_status === "paid" && cs.metadata?.order_id === order.id && cs.amount_total === order.total_cents) {
        await markOrderPaid(order.id, typeof cs.payment_intent === "string" ? cs.payment_intent : null);
        status = "paid";
      }
    } catch (err) {
      console.error("[pedido] no se pudo verificar la sesión de Stripe", err);
    }
  }

  const [{ data: items }, content] = await Promise.all([
    db.from("order_items").select("id, name, image, quantity, unit_price_cents, line_total_cents").eq("order_id", order.id).order("id"),
    getSiteContent(),
  ]);
  const lines = items ?? [];
  const paid = !["pending", "cancelled", "refunded"].includes(status);
  const wa = orderWhatsAppLink(content.contact.whatsapp, order, lines);

  const head = paid
    ? { icon: <CheckCircle2 className="size-14 text-hoja-texto" aria-hidden />, title: "¡Gracias! Pedido confirmado", text: `Te hemos enviado la confirmación a ${order.email}. Te avisaremos cuando salga del almacén.` }
    : status === "pending"
      ? { icon: <Clock className="size-14 text-sol" aria-hidden />, title: "Estamos confirmando el pago", text: "Suele tardar unos segundos. Esta página se actualiza sola." }
      : { icon: <XCircle className="size-14 text-tinta-2" aria-hidden />, title: `Pedido ${ORDER_STATUS_LABEL[status].toLowerCase()}`, text: "Si tienes cualquier duda, escríbenos y lo revisamos contigo." };

  return (
    <div className="bg-dia/60">
      <OrderSuccessEffects paid={paid} waiting={status === "pending" && !!sessionId} />
      <div className="container-x max-w-3xl py-12 sm:py-16">
        <div className="rounded-[2rem] bg-white p-6 text-center ring-1 ring-linea sm:p-10">
          <div className="flex justify-center">{head.icon}</div>
          <h1 className="mt-4 font-display text-[clamp(1.75rem,4vw,2.5rem)] leading-tight font-bold" aria-live="polite">
            {head.title}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-tinta-2">{head.text}</p>
          <p className="mt-6 inline-flex rounded-full bg-dia px-4 py-2 text-sm">
            Pedido nº <strong className="ml-1 tabular-nums">{order.number}</strong>
            <span className="mx-2 text-linea">|</span>
            {ORDER_STATUS_LABEL[status]}
          </p>
        </div>

        <section className="mt-6 rounded-[2rem] bg-white p-6 ring-1 ring-linea sm:p-8" aria-labelledby="resumen">
          <h2 id="resumen" className="font-display text-xl font-bold">
            Resumen
          </h2>
          <ul className="mt-3 divide-y divide-linea">
            {lines.map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-linea">
                  {l.image ? <Image referrerPolicy="no-referrer" src={l.image} alt="" fill sizes="56px" className="object-contain p-1" /> : null}
                </div>
                <p className="min-w-0 flex-1 text-[0.9375rem] leading-snug">
                  <span className="font-semibold tabular-nums">{l.quantity}×</span> {l.name}
                </p>
                <p className="shrink-0 font-semibold tabular-nums">{formatEUR(l.line_total_cents)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-1 border-t border-linea pt-4 text-[0.9375rem]">
            <div className="flex justify-between">
              <dt className="text-tinta-2">Subtotal</dt>
              <dd className="tabular-nums">{formatEUR(order.subtotal_cents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-tinta-2">Envío</dt>
              <dd className="tabular-nums">{order.shipping_cents ? formatEUR(order.shipping_cents) : "Gratis"}</dd>
            </div>
            <div className="flex justify-between pt-1 text-lg font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatEUR(order.total_cents)}</dd>
            </div>
          </dl>
          <div className="mt-6 grid gap-1 rounded-2xl bg-dia p-4 text-sm">
            <p className="font-semibold">Entrega</p>
            <p>{order.full_name}</p>
            <p>
              {order.address}, {order.postal_code} {order.city}
            </p>
            <p>{order.phone}</p>
          </div>
        </section>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-sol flex-1">
            <MessageCircle className="size-5" aria-hidden /> Enviar resumen por WhatsApp
          </a>
          <Link href={session ? "/cuenta" : "/tienda"} className="btn btn-outline flex-1">
            {session ? "Ver mis pedidos" : "Seguir comprando"}
          </Link>
        </div>
      </div>
    </div>
  );
}
