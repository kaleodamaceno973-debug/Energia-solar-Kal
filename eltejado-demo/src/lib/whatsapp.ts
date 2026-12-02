import { formatEUR } from "@/lib/money";

type Line = { name: string; quantity: number; line_total_cents: number };

/** Enlace wa.me con el resumen del pedido ya escrito. */
export function orderWhatsAppLink(
  phone: string,
  order: { number: number; total_cents: number; full_name: string },
  items: Line[],
) {
  const lines = [
    `Hola, soy ${order.full_name}. Os escribo por mi pedido nº ${order.number}:`,
    ...items.map((i) => `• ${i.quantity} × ${i.name} — ${formatEUR(i.line_total_cents)}`),
    `Total: ${formatEUR(order.total_cents)}`,
  ];
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function productWhatsAppLink(phone: string, productName: string, url: string) {
  const text = `Hola, quiero información sobre: ${productName}\n${url}`;
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
