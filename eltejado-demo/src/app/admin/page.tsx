import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { SalesChart } from "@/components/admin/sales-chart";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { formatEUR } from "@/lib/money";

export const metadata = { title: "Resumen" };

const timeFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

function daysAgoISO(days: number) {
  return new Date(Date.now() - days * 864e5).toISOString();
}

export default async function AdminHome() {
  const { db } = await requireAdmin();
  const [{ data: sales }, { data: recent }, { count: pendingCount }, { count: toShip }, { count: messages }] = await Promise.all([
    db.rpc("sales_by_day", { p_days: 30 }),
    db.from("orders").select("id, number, full_name, status, total_cents, created_at").order("created_at", { ascending: false }).limit(8),
    db.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("orders").select("id", { count: "exact", head: true }).in("status", ["paid", "processing"]),
    db.from("contact_messages").select("id", { count: "exact", head: true }).gte("created_at", daysAgoISO(7)),
  ]);

  const points = (sales ?? []).map((s) => ({ day: s.day, revenue: Number(s.revenue_cents), orders: Number(s.orders) }));
  const revenue30 = points.reduce((s, p) => s + p.revenue, 0);
  const orders30 = points.reduce((s, p) => s + p.orders, 0);
  const today = points.at(-1) ?? { revenue: 0, orders: 0 };

  const kpis = [
    { label: "Ventas 30 días", value: formatEUR(revenue30), hint: `${orders30} pedidos pagados` },
    { label: "Pedidos de hoy", value: String(today.orders), hint: `${formatEUR(today.revenue)} cobrados` },
    { label: "Ticket medio", value: orders30 ? formatEUR(Math.round(revenue30 / orders30)) : "—", hint: "últimos 30 días" },
    { label: "Por preparar", value: String(toShip ?? 0), hint: `${pendingCount ?? 0} pendientes de pago` },
  ];

  return (
    <>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Resumen</h1>
      <dl className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col-reverse rounded-[1.25rem] bg-white p-4 ring-1 ring-linea sm:p-5">
            <p className="mt-1 text-xs text-tinta-2">{k.hint}</p>
            <dd className="font-display text-2xl font-bold tabular-nums sm:text-3xl">{k.value}</dd>
            <dt className="mb-2 text-sm font-semibold text-tinta-2">{k.label}</dt>
          </div>
        ))}
      </dl>

      <section className="mt-6 rounded-[1.5rem] bg-white p-4 ring-1 ring-linea sm:p-6" aria-labelledby="ventas">
        <h2 id="ventas" className="mb-4 font-sans text-lg font-bold tracking-normal">
          Ventas diarias (30 días)
        </h2>
        <SalesChart data={points} />
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="rounded-[1.5rem] bg-white ring-1 ring-linea" aria-labelledby="ultimos">
          <div className="flex items-center justify-between p-5 pb-2">
            <h2 id="ultimos" className="font-sans text-lg font-bold tracking-normal">
              Últimos pedidos
            </h2>
            <Link href="/admin/pedidos" className="text-sm font-semibold text-panel hover:underline">
              Ver todos
            </Link>
          </div>
          {recent?.length ? (
            <ul className="divide-y divide-linea">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/pedidos/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-dia/60">
                    <span className="w-14 font-semibold tabular-nums">#{o.number}</span>
                    <span className="min-w-0 flex-1 truncate">{o.full_name}</span>
                    <OrderStatusBadge status={o.status} />
                    <span className="w-24 text-right font-semibold tabular-nums">{formatEUR(o.total_cents)}</span>
                    <span className="w-full text-xs text-tinta-2 sm:w-28 sm:text-right">{timeFmt.format(new Date(o.created_at))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 pt-2 pb-6 text-tinta-2">Aún no hay pedidos. Cuando entre el primero lo verás aquí.</p>
          )}
        </section>
        <section className="rounded-[1.5rem] bg-noche p-6 text-white" aria-label="Atajos">
          <p className="font-display text-xl font-bold">Atajos</p>
          <ul className="mt-4 space-y-2 text-[0.9375rem]">
            <li>
              <Link href="/admin/productos/nuevo" className="block rounded-xl bg-white/8 px-4 py-3 hover:bg-white/14">
                Añadir producto
              </Link>
            </li>
            <li>
              <Link href="/admin/pedidos?estado=paid" className="block rounded-xl bg-white/8 px-4 py-3 hover:bg-white/14">
                Pedidos por preparar
              </Link>
            </li>
            <li>
              <Link href="/admin/contenido" className="block rounded-xl bg-white/8 px-4 py-3 hover:bg-white/14">
                Editar anuncio y banners
              </Link>
            </li>
            <li>
              <Link href="/admin/mensajes" className="block rounded-xl bg-white/8 px-4 py-3 hover:bg-white/14">
                Mensajes de contacto ({messages ?? 0} esta semana)
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
