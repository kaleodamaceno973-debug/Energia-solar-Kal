"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
import { Loader2, Lock, ShoppingBag } from "lucide-react";
import { cart, useCart } from "@/lib/cart-store";
import { checkoutSchema, fieldErrors } from "@/lib/validation";
import { FREE_SHIPPING_FROM_CENTS, formatEUR, shippingFor } from "@/lib/money";

type Defaults = { email: string; fullName: string; phone: string; address: string; city: string; postalCode: string };

const FIELDS: { name: keyof Defaults; label: string; type?: string; autoComplete: string; inputMode?: "tel" | "numeric" | "email"; span?: boolean }[] = [
  { name: "fullName", label: "Nombre y apellidos", autoComplete: "name", span: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", inputMode: "email" },
  { name: "phone", label: "Teléfono", type: "tel", autoComplete: "tel", inputMode: "tel" },
  { name: "address", label: "Dirección de entrega", autoComplete: "street-address", span: true },
  { name: "city", label: "Localidad", autoComplete: "address-level2" },
  { name: "postalCode", label: "Código postal", autoComplete: "postal-code", inputMode: "numeric" },
];

export function CheckoutForm({ defaults, signedIn }: { defaults: Defaults; signedIn: boolean }) {
  const { lines, subtotal } = useCart();
  const [values, setValues] = useState(defaults);
  const [notes, setNotes] = useState("");
  const [accept, setAccept] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [formError, setFormError] = useState<string | null>(null);
  // true solo en el navegador (el carrito vive en localStorage).
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  // Refresca precios al entrar en el checkout.
  useEffect(() => {
    if (!lines.length) return;
    fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: lines.map((l) => l.productId) }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json && cart.sync(json.products)) setFormError("Algún precio ha cambiado desde que lo añadiste. Hemos actualizado el resumen.");
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shipping = shippingFor(subtotal);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const payload = {
      ...values,
      notes,
      acceptTerms: accept,
      items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
    };
    const parsed = checkoutSchema.safeParse(payload);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      const first = Object.keys(errs)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string; fields?: Record<string, string> };
      if (!res.ok || !json.url) {
        if (json.fields) setErrors(json.fields);
        setFormError(json.error ?? "No hemos podido iniciar el pago. Inténtalo de nuevo.");
        setStatus("idle");
        return;
      }
      window.location.assign(json.url);
    } catch {
      setFormError("Sin conexión con el servidor. Comprueba tu red y vuelve a intentarlo.");
      setStatus("idle");
    }
  };

  if (mounted && !lines.length) {
    return (
      <div className="mt-10 flex flex-col items-center rounded-[1.75rem] bg-white px-6 py-16 text-center ring-1 ring-linea">
        <ShoppingBag className="size-12 text-panel" aria-hidden />
        <h2 className="mt-4 font-display text-2xl font-bold">Tu carrito está vacío</h2>
        <p className="mt-2 text-tinta-2">Añade algún producto para finalizar la compra.</p>
        <Link href="/tienda" className="btn btn-tinta mt-6">
          Ir a la tienda
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-10">
      <div className="space-y-6">
        <fieldset className="rounded-[1.75rem] bg-white p-5 ring-1 ring-linea sm:p-8">
          <legend className="sr-only">Datos de envío</legend>
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-bold">Datos de envío</h2>
            {!signedIn ? (
              <p className="text-sm text-tinta-2">
                ¿Ya tienes cuenta?{" "}
                <Link href="/entrar?next=/checkout" className="font-semibold text-panel hover:underline">
                  Entra
                </Link>{" "}
                y sigue tus pedidos.
              </p>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <div key={f.name} className={f.span ? "sm:col-span-2" : undefined}>
                <label htmlFor={`f-${f.name}`} className="label">
                  {f.label}
                </label>
                <input
                  id={`f-${f.name}`}
                  name={f.name}
                  type={f.type ?? "text"}
                  inputMode={f.inputMode}
                  autoComplete={f.autoComplete}
                  value={values[f.name]}
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                  aria-invalid={!!errors[f.name]}
                  aria-describedby={errors[f.name] ? `e-${f.name}` : undefined}
                  className="field"
                />
                {errors[f.name] ? (
                  <p id={`e-${f.name}`} className="field-error">
                    {errors[f.name]}
                  </p>
                ) : null}
              </div>
            ))}
            <div className="sm:col-span-2">
              <label htmlFor="f-notes" className="label">
                Notas para la entrega <span className="font-normal text-tinta-2">(opcional)</span>
              </label>
              <textarea id="f-notes" rows={3} value={notes} maxLength={500} onChange={(e) => setNotes(e.target.value)} className="field h-auto py-3" />
            </div>
          </div>
          <p className="mt-4 text-sm text-tinta-2">Enviamos a península. Para Baleares, Canarias, Ceuta o Melilla escríbenos antes y te damos el coste.</p>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-[1.75rem] bg-white p-5 ring-1 ring-linea sm:p-7">
          <h2 className="font-display text-2xl font-bold">Tu pedido</h2>
          <ul className="mt-4 max-h-80 divide-y divide-linea overflow-y-auto" data-lenis-prevent>
            {lines.map((l) => (
              <li key={l.productId} className="flex items-center gap-3 py-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-linea">
                  {l.image ? <Image referrerPolicy="no-referrer" src={l.image} alt="" fill sizes="56px" className="object-contain p-1" /> : null}
                  <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-marino text-[0.6875rem] font-bold text-white">{l.quantity}</span>
                </div>
                <p className="line-clamp-2 min-w-0 flex-1 text-sm leading-snug">{l.name}</p>
                <p className="shrink-0 text-sm font-semibold tabular-nums">{formatEUR(l.priceCents * l.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-linea pt-4 text-[0.9375rem]">
            <div className="flex justify-between">
              <dt className="text-tinta-2">Subtotal</dt>
              <dd className="tabular-nums">{formatEUR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-tinta-2">Envío península</dt>
              <dd className="tabular-nums">{shipping ? formatEUR(shipping) : "Gratis"}</dd>
            </div>
            {shipping ? <p className="text-xs text-tinta-2">Gratis a partir de {formatEUR(FREE_SHIPPING_FROM_CENTS)}.</p> : null}
            <div className="flex justify-between pt-2 text-xl font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatEUR(subtotal + shipping)}</dd>
            </div>
            <p className="text-xs text-tinta-2">IVA incluido</p>
          </dl>

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm">
            <input
              id="f-acceptTerms"
              type="checkbox"
              checked={accept}
              onChange={(e) => setAccept(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-[var(--color-panel)]"
              aria-invalid={!!errors.acceptTerms}
              aria-describedby={errors.acceptTerms ? "e-acceptTerms" : undefined}
            />
            <span>
              Acepto las{" "}
              <Link href="/terminos" className="font-semibold underline" target="_blank">
                condiciones de compra
              </Link>{" "}
              y la{" "}
              <Link href="/privacidad" className="font-semibold underline" target="_blank">
                política de privacidad
              </Link>
              .
            </span>
          </label>
          {errors.acceptTerms ? (
            <p id="e-acceptTerms" className="field-error">
              {errors.acceptTerms}
            </p>
          ) : null}
          {errors.items ? <p className="field-error">{errors.items}</p> : null}

          {formError ? (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
              {formError}
            </p>
          ) : null}

          <button type="submit" className="btn btn-sol mt-5 w-full text-base" disabled={status === "sending" || !mounted}>
            {status === "sending" ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Lock className="size-5" aria-hidden />}
            {status === "sending" ? "Conectando con el pago…" : `Pagar ${formatEUR(subtotal + shipping)}`}
          </button>
          <p className="mt-3 text-center text-xs text-tinta-2">Pago gestionado por Stripe · modo de prueba, no se cobra nada real</p>
        </div>
      </aside>
    </form>
  );
}
