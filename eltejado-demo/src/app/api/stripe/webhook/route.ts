import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { serverEnv } from "@/lib/server-env";
import { markOrderPaid } from "@/lib/orders";
import { createAdminClient } from "@/lib/supabase/server";

// Stripe necesita el cuerpo sin tocar para verificar la firma.
export async function POST(request: Request) {
  const secret = serverEnv().STRIPE_WEBHOOK_SECRET;
  const stripe = getStripe();
  if (!secret || !stripe) return NextResponse.json({ error: "Webhook no configurado" }, { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Falta la firma" }, { status: 400 });

  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Firma no válida" }, { status: 400 });
  }

  const db = createAdminClient();

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      const orderId = session.metadata?.order_id ?? session.client_reference_id;
      if (orderId && session.payment_status === "paid") {
        // Comprobamos que el importe cobrado coincide con el del pedido.
        const { data: order } = await db.from("orders").select("total_cents").eq("id", orderId).maybeSingle();
        if (order && session.amount_total === order.total_cents) {
          await markOrderPaid(orderId, typeof session.payment_intent === "string" ? session.payment_intent : null);
        } else {
          console.error(`[webhook] Importe no coincide para el pedido ${orderId}`);
        }
      }
      break;
    }
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const orderId = event.data.object.metadata?.order_id;
      if (orderId) await db.from("orders").update({ status: "cancelled" }).eq("id", orderId).eq("status", "pending");
      break;
    }
    case "charge.refunded": {
      const charge = event.data.object;
      const orderId = charge.metadata?.order_id;
      const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : null;
      if (charge.refunded) {
        if (orderId) await db.from("orders").update({ status: "refunded" }).eq("id", orderId);
        else if (pi) await db.from("orders").update({ status: "refunded" }).eq("stripe_payment_intent", pi);
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
