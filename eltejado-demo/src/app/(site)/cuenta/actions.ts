"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, profileSchema } from "@/lib/validation";

export type ProfileState = { ok?: boolean; error?: string; errors?: Record<string, string>; values?: Record<string, string> };

export async function updateProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const values = Object.fromEntries(["fullName", "phone", "address", "city", "postalCode"].map((k) => [k, String(form.get(k) ?? "")]));
  const parsed = profileSchema.safeParse(values);
  // Devolvemos lo escrito para que React no lo borre al reiniciar el formulario.
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Tu sesión ha caducado. Vuelve a entrar.", values };
  const v = parsed.data;
  // RLS + el trigger protect_profile_role impiden tocar el rol desde aquí.
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: v.fullName, phone: v.phone || null, address: v.address || null, city: v.city || null, postal_code: v.postalCode || null })
    .eq("id", auth.user.id);
  if (error) return { error: "No se han podido guardar los cambios.", values };
  revalidatePath("/cuenta");
  return { ok: true, values };
}

export async function cancelOrder(orderId: string): Promise<{ ok: boolean; error?: string }> {
  if (!z.uuid().safeParse(orderId).success) return { ok: false, error: "Pedido no válido" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_my_order", { p_order_id: orderId });
  if (error) return { ok: false, error: error.message.includes("ya no se puede") ? "Este pedido ya no se puede cancelar desde la web. Escríbenos." : "No se ha podido cancelar." };
  revalidatePath("/cuenta");
  return { ok: true };
}
