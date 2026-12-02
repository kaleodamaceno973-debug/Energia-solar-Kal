import { NextResponse } from "next/server";
import { checkoutSchema, fieldErrors } from "@/lib/validation";
import { CheckoutError, priceCart } from "@/lib/orders";
import { createAdminClient, getSession } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";
import { siteUrl } from "@/lib/env";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Petición no válida" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisa los datos del formulario", fields: fieldErrors(parsed.error) }, { status: 422 });
  }
  const input = parsed.data;

  let stripe;
  try {
    stripe = getStripe();
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
  if (!stripe) {
    return NextResponse.json(
      { error: "El pago online no está configurado todavía. Escríbenos por WhatsApp y te ayudamos con el pedido." },
      { status: 503 },
    );
  }

  try {
    const cart = await priceCart(input.items);
    const session = await getSession();
    const db = createAdminClient();

    const { data: order, error } = await db
      .from("orders")
      .insert({
        user_id: session?.userId ?? null,
        email: input.email.toLowerCase(),
        full_name: input.fullName,
        phone: input.phone,
        address: input.address,
        city: input.city,
        postal_code: input.postalCode,
        notes: input.notes || null,
        subtotal_cents: cart.subtotal,
        shipping_cents: cart.shipping,
        total_cents: cart.total,
      })
      .select("id, number")
      .single();
    if (error) throw new Error(error.message);

    const { error: itemsError } = await db
      .from("order_items")
      .insert(cart.lines.map((l) => ({ ...l, order_id: order.id })));
    if (itemsError) throw new Error(itemsError.message);

    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: input.email,
      client_reference_id: order.id,
      locale: "es",
      metadata: { order_id: order.id, order_number: String(order.number) },
      payment_intent_data: { metadata: { order_id: order.id } },
      line_items: [
        ...cart.lines.map((l) => ({
          quantity: l.quantity,
          price_data: {
            currency: "eur",
            unit_amount: l.unit_price_cents,
            product_data: { name: l.name.slice(0, 250), ...(l.image ? { images: [l.image] } : {}) },
          },
        })),
        ...(cart.shipping
          ? [{ quantity: 1, price_data: { currency: "eur", unit_amount: cart.shipping, product_data: { name: "Envío península" } } }]
          : []),
      ],
      success_url: `${siteUrl}/pedido/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/checkout?cancelado=1`,
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
    });

    await db.from("orders").update({ stripe_session_id: checkout.id }).eq("id", order.id);
    return NextResponse.json({ url: checkout.url });
  } catch (err) {
    if (err instanceof CheckoutError) return NextResponse.json({ error: err.message }, { status: 409 });
    console.error("[checkout]", err);
    return NextResponse.json({ error: "No hemos podido iniciar el pago. Inténtalo de nuevo en unos minutos." }, { status: 500 });
  }
}
