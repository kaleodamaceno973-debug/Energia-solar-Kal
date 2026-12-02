import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { shippingFor } from "@/lib/money";
import { sendMail, orderConfirmationEmail } from "@/lib/email";
import { serverEnv } from "@/lib/server-env";
import type { CheckoutInput } from "@/lib/validation";

export class CheckoutError extends Error {}

/** Calcula el pedido SOLO con precios de la base de datos (nunca los del navegador). */
export async function priceCart(items: CheckoutInput["items"]) {
  const merged = new Map<number, number>();
  for (const line of items) merged.set(line.productId, Math.min(99, (merged.get(line.productId) ?? 0) + line.quantity));

  const db = createAdminClient();
  const { data: products, error } = await db
    .from("products")
    .select("id, name, price_cents, stock_status, active, images")
    .in("id", [...merged.keys()]);
  if (error) throw new Error(error.message);

  const lines = [...merged.entries()].map(([id, quantity]) => {
    const p = products?.find((x) => x.id === id);
    if (!p || !p.active) throw new CheckoutError("Uno de los productos ya no está disponible. Revisa tu carrito.");
    if (p.price_cents == null) throw new CheckoutError(`"${p.name}" no tiene precio de venta online. Pide presupuesto.`);
    if (p.stock_status === "out_of_stock") throw new CheckoutError(`"${p.name}" está agotado.`);
    return {
      product_id: p.id,
      name: p.name,
      image: p.images[0] ?? null,
      unit_price_cents: p.price_cents,
      quantity,
      line_total_cents: p.price_cents * quantity,
    };
  });

  const subtotal = lines.reduce((sum, l) => sum + l.line_total_cents, 0);
  const shipping = shippingFor(subtotal);
  return { lines, subtotal, shipping, total: subtotal + shipping };
}

/** Marca el pedido como pagado (idempotente) y envía la confirmación una sola vez. */
export async function markOrderPaid(orderId: string, paymentIntent: string | null) {
  const db = createAdminClient();
  const { data: order } = await db.from("orders").select("*").eq("id", orderId).maybeSingle();
  if (!order) return { ok: false as const, reason: "not_found" };

  if (order.status === "pending" || order.status === "cancelled") {
    const { error } = await db
      .from("orders")
      .update({ status: "paid", paid_at: new Date().toISOString(), stripe_payment_intent: paymentIntent })
      .eq("id", orderId)
      .in("status", ["pending", "cancelled"]);
    if (error) throw new Error(error.message);
  }

  if (!order.confirmation_sent_at) {
    // Reservamos el envío con un update condicional para no mandar dos emails si Stripe reintenta.
    const { data: claimed } = await db
      .from("orders")
      .update({ confirmation_sent_at: new Date().toISOString() })
      .eq("id", orderId)
      .is("confirmation_sent_at", null)
      .select("id");
    if (claimed?.length) {
      const { data: items } = await db.from("order_items").select("name, quantity, line_total_cents").eq("order_id", orderId);
      const mail = orderConfirmationEmail(order, items ?? []);
      await sendMail({ to: order.email, ...mail });
      const notify = serverEnv().ADMIN_NOTIFY_EMAIL;
      if (notify) await sendMail({ to: notify, ...mail, subject: `Nuevo pedido nº ${order.number}` });
    }
  }
  return { ok: true as const };
}
