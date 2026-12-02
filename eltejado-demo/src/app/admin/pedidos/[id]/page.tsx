import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { requireAdmin } from "@/lib/auth/require-admin";
import { StatusSelect } from "@/components/admin/status-select";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { formatEUR } from "@/lib/money";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/validation";

export const metadata = { title: "Pedido" };

const dateFmt = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Madrid" });

export default async function AdminPedido({ params }: PageProps<"/admin/pedidos/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db } = await requireAdmin();
  const [{ data: order }, { data: items }, { data: events }] = await Promise.all([
    db.from("orders").select("*").eq("id", id).maybeSingle(),
    db.from("order_items").select("*").eq("order_id", id).order("id"),
    db.from("order_events").select("*").eq("order_id", id).order("created_at"),
  ]);
  if (!order) notFound();
  const phone = order.phone.replace(/\D/g, "");
  const wa = `https://wa.me/${phone.length === 9 ? `34${phone}` : phone}?text=${encodeURIComponent(`Hola ${order.full_name}, te escribimos de El Tejado Solar por tu pedido nº ${order.number}.`)}`;

  return (
    <>
      <Link href="/admin/pedidos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-panel hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Pedidos
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold tabular-nums sm:text-4xl">Pedido #{order.number}</h1>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-tinta-2">Creado el {dateFmt.format(new Date(order.created_at))}</p>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="rounded-[1.25rem] bg-white p-5 ring-1 ring-linea sm:p-6" aria-labelledby="art">
          <h2 id="art" className="font-sans text-lg font-bold tracking-normal">
            Artículos
          </h2>
          <ul className="mt-3 divide-y divide-linea">
            {(items ?? []).map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-linea">
                  {i.image ? <Image referrerPolicy="no-referrer" src={i.image} alt="" fill sizes="48px" className="object-contain p-1" /> : null}
                </div>
                <p className="min-w-0 flex-1 text-sm">
                  <span className="font-semibold">{i.quantity}×</span> {i.name}
                  <span className="block text-tinta-2">{formatEUR(i.unit_price_cents)} / ud.</span>
                </p>
                <p className="font-semibold tabular-nums">{formatEUR(i.line_total_cents)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-1 border-t border-linea pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-tinta-2">Subtotal</dt>
              <dd className="tabular-nums">{formatEUR(order.subtotal_cents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-tinta-2">Envío</dt>
              <dd className="tabular-nums">{order.shipping_cents ? formatEUR(order.shipping_cents) : "Gratis"}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatEUR(order.total_cents)}</dd>
            </div>
          </dl>
          {order.stripe_payment_intent ? <p className="mt-4 text-xs text-tinta-2">Stripe: {order.stripe_payment_intent}</p> : null}
        </section>

        <div className="space-y-6">
          <section className="rounded-[1.25rem] bg-white p-5 ring-1 ring-linea" aria-labelledby="est">
            <h2 id="est" className="mb-3 font-sans text-lg font-bold tracking-normal">
              Cambiar estado
            </h2>
            <StatusSelect orderId={order.id} status={order.status} withNote />
            <p className="mt-3 text-xs text-tinta-2">Al marcar «Enviado» o «Entregado» se avisa al cliente por email. Su panel se actualiza al instante.</p>
          </section>
          <section className="rounded-[1.25rem] bg-white p-5 text-sm ring-1 ring-linea" aria-labelledby="cli">
            <h2 id="cli" className="mb-2 font-sans text-lg font-bold tracking-normal">
              Cliente
            </h2>
            <p className="font-medium">{order.full_name}</p>
            <p>
              <a href={`mailto:${order.email}`} className="text-panel hover:underline">
                {order.email}
              </a>
            </p>
            <p>{order.phone}</p>
            <p className="mt-2">
              {order.address}, {order.postal_code} {order.city}
            </p>
            {order.notes ? <p className="mt-3 rounded-xl bg-dia p-3">«{order.notes}»</p> : null}
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-4 min-h-10 w-full text-sm">
              <MessageCircle className="size-4" aria-hidden /> Escribir por WhatsApp
            </a>
          </section>
          <section className="rounded-[1.25rem] bg-white p-5 ring-1 ring-linea" aria-labelledby="hist">
            <h2 id="hist" className="mb-3 font-sans text-lg font-bold tracking-normal">
              Historial
            </h2>
            <ol className="space-y-3 border-l border-linea pl-4 text-sm">
              {(events ?? []).map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute top-1.5 -left-[1.3rem] size-2 rounded-full bg-sol" aria-hidden />
                  <p className="font-semibold">{ORDER_STATUS_LABEL[e.status as OrderStatus] ?? e.status}</p>
                  <p className="text-tinta-2">{dateFmt.format(new Date(e.created_at))}</p>
                  {e.note ? <p className="mt-1">{e.note}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
