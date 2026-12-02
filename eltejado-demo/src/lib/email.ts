import "server-only";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { serverEnv } from "@/lib/server-env";
import { siteUrl } from "@/lib/env";
import { formatEUR } from "@/lib/money";

type Mail = { to: string; subject: string; html: string; text: string };

/** Envía con Resend si hay clave; si no, por SMTP (Mailpit en local); si no, lo deja en el log. */
export async function sendMail(mail: Mail): Promise<boolean> {
  const env = serverEnv();
  try {
    if (env.RESEND_API_KEY) {
      const { error } = await new Resend(env.RESEND_API_KEY).emails.send({ from: env.EMAIL_FROM, ...mail });
      if (error) throw new Error(error.message);
      return true;
    }
    if (env.SMTP_HOST) {
      const transport = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT ?? 587,
        secure: env.SMTP_PORT === 465,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      });
      await transport.sendMail({ from: env.EMAIL_FROM, ...mail });
      return true;
    }
    console.info(`[email] Sin proveedor configurado. Se habría enviado "${mail.subject}" a ${mail.to}`);
    return false;
  } catch (err) {
    console.error("[email] Error al enviar:", err instanceof Error ? err.message : err);
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function orderConfirmationEmail(
  order: { id: string; number: number; full_name: string; total_cents: number; shipping_cents: number; subtotal_cents: number; address: string; city: string; postal_code: string },
  items: { name: string; quantity: number; line_total_cents: number }[],
): Omit<Mail, "to"> {
  const url = `${siteUrl}/pedido/${order.id}`;
  const rows = items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #e6ebf2">${i.quantity} × ${esc(i.name)}</td><td style="padding:8px 0;border-bottom:1px solid #e6ebf2;text-align:right;white-space:nowrap">${formatEUR(i.line_total_cents)}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:#0d1b33">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#0b1e46;padding:28px 32px;color:#ffd23f;font-size:22px;font-weight:bold">El Tejado Solar</td></tr>
<tr><td style="padding:32px">
<h1 style="font-size:22px;margin:0 0 8px">Pedido nº ${order.number} confirmado</h1>
<p style="margin:0 0 24px;line-height:1.5">Hola ${esc(order.full_name)}, hemos recibido tu pago. Te avisaremos por email cuando salga el envío.</p>
<table role="presentation" width="100%" style="font-size:14px">${rows}
<tr><td style="padding:8px 0">Envío</td><td style="padding:8px 0;text-align:right">${order.shipping_cents ? formatEUR(order.shipping_cents) : "Gratis"}</td></tr>
<tr><td style="padding:8px 0;font-weight:bold">Total (IVA incluido)</td><td style="padding:8px 0;text-align:right;font-weight:bold">${formatEUR(order.total_cents)}</td></tr></table>
<p style="margin:24px 0 0;line-height:1.5;font-size:14px">Entrega en: ${esc(order.address)}, ${esc(order.postal_code)} ${esc(order.city)}</p>
<p style="margin:24px 0 0"><a href="${url}" style="display:inline-block;background:#f7a600;color:#0b1e46;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Ver el estado del pedido</a></p>
</td></tr></table></td></tr></table></body></html>`;
  const text = [
    `Pedido nº ${order.number} confirmado`,
    `Hola ${order.full_name}, hemos recibido tu pago.`,
    ...items.map((i) => `${i.quantity} × ${i.name}: ${formatEUR(i.line_total_cents)}`),
    `Envío: ${order.shipping_cents ? formatEUR(order.shipping_cents) : "Gratis"}`,
    `Total: ${formatEUR(order.total_cents)}`,
    `Estado del pedido: ${url}`,
  ].join("\n");
  return { subject: `Pedido nº ${order.number} confirmado · El Tejado Solar`, html, text };
}

/** Aviso al cliente cuando el pedido cambia a enviado o entregado. */
export function orderStatusEmail(order: { id: string; number: number; full_name: string }, statusLabel: string, note?: string | null): Omit<Mail, "to"> {
  const url = `${siteUrl}/pedido/${order.id}`;
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:#0d1b33">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#0b1e46;padding:28px 32px;color:#ffd23f;font-size:22px;font-weight:bold">El Tejado Solar</td></tr>
<tr><td style="padding:32px">
<h1 style="font-size:22px;margin:0 0 8px">Tu pedido nº ${order.number}: ${esc(statusLabel.toLowerCase())}</h1>
<p style="margin:0 0 16px;line-height:1.5">Hola ${esc(order.full_name)}, hay novedades en tu pedido.</p>
${note ? `<p style="margin:0 0 16px;line-height:1.5;background:#eef4fc;padding:12px 16px;border-radius:12px">${esc(note)}</p>` : ""}
<p style="margin:24px 0 0"><a href="${url}" style="display:inline-block;background:#f7a600;color:#0b1e46;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Ver el pedido</a></p>
</td></tr></table></td></tr></table></body></html>`;
  return {
    subject: `Pedido nº ${order.number}: ${statusLabel.toLowerCase()} · El Tejado Solar`,
    html,
    text: `Tu pedido nº ${order.number}: ${statusLabel}.\n${note ?? ""}\n${url}`,
  };
}
