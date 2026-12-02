"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require-admin";
import { orderStatusSchema, ORDER_STATUS_LABEL } from "@/lib/validation";
import { orderStatusEmail, sendMail } from "@/lib/email";

const schema = z.object({ orderId: z.uuid(), status: orderStatusSchema, note: z.string().trim().max(500).optional() });

export async function setOrderStatus(input: { orderId: string; status: string; note?: string }): Promise<{ ok: boolean; error?: string }> {
  const { db } = await requireAdmin();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Datos no válidos" };
  const { orderId, status, note } = parsed.data;

  const { data: order, error } = await db
    .from("orders")
    .update({ status, ...(status === "paid" ? { paid_at: new Date().toISOString() } : {}) })
    .eq("id", orderId)
    .select("id, number, full_name, email")
    .single();
  if (error || !order) return { ok: false, error: "No se ha podido actualizar el pedido" };

  if (note) {
    // El trigger ya registró el cambio; añadimos la nota al último evento.
    const { data: last } = await db.from("order_events").select("id").eq("order_id", orderId).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (last) await db.from("order_events").update({ note }).eq("id", last.id);
  }

  if (status === "shipped" || status === "delivered") {
    await sendMail({ to: order.email, ...orderStatusEmail(order, ORDER_STATUS_LABEL[status], note) });
  }

  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${orderId}`);
  revalidatePath("/admin");
  return { ok: true };
}
