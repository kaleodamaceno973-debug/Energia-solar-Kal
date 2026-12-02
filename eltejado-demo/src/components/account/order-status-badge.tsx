import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/validation";

const TONE: Record<OrderStatus, string> = {
  pending: "bg-sol/20 text-tinta ring-sol/50",
  paid: "bg-panel/12 text-panel ring-panel/30",
  processing: "bg-panel/12 text-panel ring-panel/30",
  shipped: "bg-marino text-white ring-marino",
  delivered: "bg-hoja/15 text-hoja-texto ring-hoja/40",
  cancelled: "bg-linea/60 text-tinta-2 ring-linea",
  refunded: "bg-linea/60 text-tinta-2 ring-linea",
};

export function OrderStatusBadge({ status }: { status: string }) {
  const s = (status in TONE ? status : "pending") as OrderStatus;
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${TONE[s]}`}>{ORDER_STATUS_LABEL[s]}</span>;
}

/** Línea de progreso del pedido: pagado → preparando → enviado → entregado. */
export function OrderTimeline({ status }: { status: string }) {
  const steps: OrderStatus[] = ["paid", "processing", "shipped", "delivered"];
  const idx = steps.indexOf(status as OrderStatus);
  if (status === "cancelled" || status === "refunded" || status === "pending") return null;
  return (
    <ol className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Progreso del pedido">
      {steps.map((s, i) => (
        <li key={s} className="text-[0.6875rem] text-tinta-2 sm:text-xs">
          <span className={`mb-1.5 block h-1.5 rounded-full transition-colors duration-700 ${i <= idx ? "bg-hoja" : "bg-linea"}`} aria-hidden />
          <span className={i <= idx ? "font-semibold text-tinta" : undefined}>{ORDER_STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}
