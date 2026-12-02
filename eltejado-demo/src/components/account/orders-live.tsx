"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Package, Radio } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cancelOrder } from "@/app/(site)/cuenta/actions";
import { formatEUR } from "@/lib/money";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/validation";
import {
  OrderStatusBadge,
  OrderTimeline,
} from "@/components/account/order-status-badge";

export type AccountOrder = {
  id: string;
  number: number;
  status: string;
  total_cents: number;
  created_at: string;
  items: { name: string; quantity: number }[];
};

const dateFmt = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Madrid",
});

export function OrdersLive({
  userId,
  initial,
}: {
  userId: string;
  initial: AccountOrder[];
}) {
  const [orders, setOrders] = useState(initial);
  const [live, setLive] = useState(false);
  const [pending, startTransition] = useTransition();

  // Cambios de estado en tiempo real (Supabase Realtime respeta RLS: solo llegan los pedidos propios).
  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;

    // El canal debe unirse con el token del usuario: si se une como anónimo, RLS no deja pasar ningún cambio.
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) await supabase.realtime.setAuth(session.access_token);
      if (cancelled) return;
      channel = supabase
        .channel(`orders-${userId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "orders",
            filter: `user_id=eq.${userId}`,
          },
          (payload) => {
            const row = payload.new as {
              id: string;
              status: string;
              number: number;
            };
            setOrders((list) => {
              const prev = list.find((o) => o.id === row.id);
              if (prev && prev.status !== row.status) {
                toast.success(
                  `Pedido nº ${row.number}: ${ORDER_STATUS_LABEL[row.status as OrderStatus] ?? row.status}`,
                );
              }
              return list.map((o) =>
                o.id === row.id ? { ...o, status: row.status } : o,
              );
            });
          },
        )
        .subscribe((status) => setLive(status === "SUBSCRIBED"));
    })();
    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [userId]);

  const onCancel = (o: AccountOrder) => {
    if (
      !window.confirm(
        `¿Cancelar el pedido nº ${o.number}? No se ha cobrado nada todavía.`,
      )
    )
      return;
    startTransition(async () => {
      const res = await cancelOrder(o.id);
      if (res.ok) {
        setOrders((list) =>
          list.map((x) => (x.id === o.id ? { ...x, status: "cancelled" } : x)),
        );
        toast.success(`Pedido nº ${o.number} cancelado`);
      } else toast.error(res.error ?? "No se ha podido cancelar");
    });
  };

  return (
    <section aria-labelledby="mis-pedidos">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="mis-pedidos" className="font-display text-2xl font-bold">
          Mis pedidos
        </h2>
        <p
          className="inline-flex items-center gap-2 text-sm text-tinta-2"
          aria-live="polite"
        >
          <Radio
            className={`size-4 ${live ? "text-hoja-texto" : "text-tinta-2"}`}
            aria-hidden
          />
          {live ? "Estado en directo" : "Conectando…"}
        </p>
      </div>
      {orders.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-[1.75rem] bg-dia px-6 py-14 text-center">
          <Package className="size-11 text-panel" aria-hidden />
          <p className="mt-4 font-display text-xl font-bold">
            Aún no tienes pedidos
          </p>
          <p className="mt-1 text-tinta-2">
            Cuando compres, aquí verás cada paso hasta la entrega.
          </p>
          <Link href="/tienda" className="btn btn-tinta mt-6">
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          <AnimatePresence initial={false}>
            {orders.map((o) => (
              <motion.li
                key={o.id}
                layout
                className="rounded-[1.5rem] bg-white p-5 ring-1 ring-linea sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      Pedido nº <span className="tabular-nums">{o.number}</span>
                    </p>
                    <p className="text-sm text-tinta-2">
                      {dateFmt.format(new Date(o.created_at))}
                    </p>
                  </div>
                  <motion.span
                    key={o.status}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <OrderStatusBadge status={o.status} />
                  </motion.span>
                </div>
                <p className="mt-3 line-clamp-2 text-[0.9375rem] text-tinta-2">
                  {o.items.map((i) => `${i.quantity}× ${i.name}`).join(" · ")}
                </p>
                <OrderTimeline status={o.status} />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-linea pt-4">
                  <p className="font-display text-xl font-bold tabular-nums">
                    {formatEUR(o.total_cents)}
                  </p>
                  <div className="flex gap-2">
                    {o.status === "pending" ? (
                      <button
                        type="button"
                        onClick={() => onCancel(o)}
                        disabled={pending}
                        className="btn btn-outline min-h-10 px-4 text-sm"
                      >
                        Cancelar pedido
                      </button>
                    ) : null}
                    <Link
                      href={`/pedido/${o.id}`}
                      className="btn btn-tinta min-h-10 px-4 text-sm"
                    >
                      Ver detalle
                    </Link>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
