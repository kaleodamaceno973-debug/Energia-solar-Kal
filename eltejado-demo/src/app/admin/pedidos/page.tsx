import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/require-admin";
import { StatusSelect } from "@/components/admin/status-select";
import { formatEUR } from "@/lib/money";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, orderStatusSchema } from "@/lib/validation";

export const metadata = { title: "Pedidos" };

const PAGE = 30;
const dateFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });

export default async function AdminPedidos({ searchParams }: PageProps<"/admin/pedidos">) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const estado = orderStatusSchema.safeParse(sp.estado).data;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const page = Math.max(1, Number(sp.pagina) || 1);

  let req = db.from("orders").select("id, number, full_name, email, city, status, total_cents, created_at", { count: "exact" });
  if (estado) req = req.eq("status", estado);
  if (q) {
    if (/^\d+$/.test(q)) req = req.eq("number", Number(q));
    else {
      const term = `%${q.replace(/[\\%_,()]/g, " ")}%`;
      req = req.or(`full_name.ilike.${term},email.ilike.${term}`);
    }
  }
  const { data: orders, count } = await req.order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  const pages = Math.ceil((count ?? 0) / PAGE);
  const link = (p: Record<string, string | undefined>) => {
    const s = new URLSearchParams();
    const merged = { estado, q: q || undefined, ...p };
    for (const [k, v] of Object.entries(merged)) if (v) s.set(k, v);
    return `/admin/pedidos${s.size ? `?${s}` : ""}`;
  };

  return (
    <>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Pedidos</h1>
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <nav aria-label="Filtrar por estado" className="flex gap-1.5 overflow-x-auto pb-1">
          <Link href={link({ estado: undefined, pagina: undefined })} className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm ring-1 ${!estado ? "bg-marino text-white ring-marino" : "bg-white ring-linea hover:ring-tinta"}`}>
            Todos
          </Link>
          {ORDER_STATUSES.map((s) => (
            <Link
              key={s}
              href={link({ estado: s, pagina: undefined })}
              aria-current={estado === s ? "page" : undefined}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm ring-1 ${estado === s ? "bg-marino text-white ring-marino" : "bg-white ring-linea hover:ring-tinta"}`}
            >
              {ORDER_STATUS_LABEL[s]}
            </Link>
          ))}
        </nav>
        <form className="relative lg:ml-auto lg:w-72" action="/admin/pedidos">
          {estado ? <input type="hidden" name="estado" value={estado} /> : null}
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-tinta-2" aria-hidden />
          <input name="q" defaultValue={q} placeholder="Nº, nombre o email" aria-label="Buscar pedidos" className="field h-10 pl-10 text-sm" />
        </form>
      </div>

      <div className="mt-6 overflow-x-auto rounded-[1.25rem] bg-white ring-1 ring-linea">
        {orders?.length ? (
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="border-b border-linea text-tinta-2">
              <tr>
                <th className="px-4 py-3 font-semibold">Pedido</th>
                <th className="px-4 py-3 font-semibold">Cliente</th>
                <th className="px-4 py-3 font-semibold">Fecha</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linea">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-dia/50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/pedidos/${o.id}`} className="font-semibold text-panel tabular-nums hover:underline">
                      #{o.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.full_name}</p>
                    <p className="text-tinta-2">
                      {o.email} · {o.city}
                    </p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-tinta-2">{dateFmt.format(new Date(o.created_at))}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatEUR(o.total_cents)}</td>
                  <td className="px-4 py-3">
                    <StatusSelect orderId={o.id} status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-10 text-center text-tinta-2">No hay pedidos con estos filtros.</p>
        )}
      </div>
      {pages > 1 ? (
        <nav aria-label="Paginación" className="mt-6 flex items-center justify-between text-sm">
          <span className="text-tinta-2">
            Página {page} de {pages} · {count} pedidos
          </span>
          <span className="flex gap-2">
            {page > 1 ? (
              <Link href={link({ pagina: String(page - 1) })} className="btn btn-outline min-h-10 px-4">
                Anterior
              </Link>
            ) : null}
            {page < pages ? (
              <Link href={link({ pagina: String(page + 1) })} className="btn btn-outline min-h-10 px-4">
                Siguiente
              </Link>
            ) : null}
          </span>
        </nav>
      ) : null}
    </>
  );
}
