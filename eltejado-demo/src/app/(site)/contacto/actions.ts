"use server";

import { headers } from "next/headers";
import { contactSchema, fieldErrors } from "@/lib/validation";
import { createAdminClient } from "@/lib/supabase/server";
import { sendMail } from "@/lib/email";
import { serverEnv } from "@/lib/server-env";

import { SHOWCASE } from "@/lib/showcase";

export type ContactState = { ok: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> };

const recent = new Map<string, number>();

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const values = {
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? ""),
    phone: String(form.get("phone") ?? ""),
    message: String(form.get("message") ?? ""),
  };
  // Campo trampa para bots: si viene relleno, fingimos éxito.
  if (form.get("empresa_web")) return { ok: true, message: "Mensaje enviado." };

  const parsed = contactSchema.safeParse({ ...values, acceptPrivacy: form.get("acceptPrivacy") === "on" });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), values };

  if (SHOWCASE)
    return {
      ok: false,
      message: "En esta vista previa el formulario no envía mensajes. Escríbenos por WhatsApp o al email de contacto.",
      values,
    };

  // Límite sencillo: un mensaje cada 30 s por IP.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const last = recent.get(ip) ?? 0;
  if (Date.now() - last < 30_000) return { ok: false, message: "Espera unos segundos antes de enviar otro mensaje.", values };
  recent.set(ip, Date.now());

  const { name, email, phone, message } = parsed.data;
  const { error } = await createAdminClient().from("contact_messages").insert({ name, email, phone: phone || null, message });
  if (error) {
    console.error("[contacto]", error.message);
    return { ok: false, message: "No hemos podido guardar el mensaje. Prueba de nuevo o escríbenos por WhatsApp.", values };
  }
  const notify = serverEnv().ADMIN_NOTIFY_EMAIL;
  if (notify) {
    await sendMail({
      to: notify,
      subject: `Nuevo mensaje de ${name}`,
      text: `${name} <${email}> ${phone}\n\n${message}`,
      html: `<p><strong>${escape(name)}</strong> &lt;${escape(email)}&gt; ${escape(phone)}</p><p>${escape(message).replace(/\n/g, "<br>")}</p>`,
    });
  }
  return { ok: true, message: "Mensaje enviado. Te respondemos en 24 h laborables." };
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
