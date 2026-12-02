"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { sendContact, type ContactState } from "@/app/(site)/contacto/actions";
import { contactSchema, fieldErrors } from "@/lib/validation";

export function ContactForm({ initialMessage = "" }: { initialMessage?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { ok: false });
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state.errors, ...clientErrors };

  if (state.ok) {
    return (
      <div role="status" className="flex flex-col items-center rounded-[1.75rem] bg-white p-10 text-center ring-1 ring-linea">
        <CheckCircle2 className="size-12 text-hoja-texto" aria-hidden />
        <p className="mt-4 font-display text-2xl font-bold">{state.message}</p>
        <Link href="/tienda" className="btn btn-outline mt-6">
          Volver a la tienda
        </Link>
      </div>
    );
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`c-${name}`} className="label">
        {label}
      </label>
      <input
        id={`c-${name}`}
        name={name}
        defaultValue={state.values?.[name]}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `ce-${name}` : undefined}
        className="field"
        {...props}
      />
      {errors[name] ? (
        <p id={`ce-${name}`} className="field-error">
          {errors[name]}
        </p>
      ) : null}
    </div>
  );

  return (
    <form
      action={action}
      noValidate
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const parsed = contactSchema.safeParse({
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          message: fd.get("message"),
          acceptPrivacy: fd.get("acceptPrivacy") === "on",
        });
        if (!parsed.success) {
          e.preventDefault();
          const errs = fieldErrors(parsed.error);
          setClientErrors(errs);
          document.getElementById(`c-${Object.keys(errs)[0]}`)?.focus();
        } else setClientErrors({});
      }}
      className="space-y-4 rounded-[1.75rem] bg-white p-5 ring-1 ring-linea sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {field("name", "Nombre", { autoComplete: "name" })}
        {field("phone", "Teléfono (opcional)", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
      </div>
      {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
      <div>
        <label htmlFor="c-message" className="label">
          ¿En qué te ayudamos?
        </label>
        <textarea
          id="c-message"
          name="message"
          rows={6}
          defaultValue={state.values?.message ?? initialMessage}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "ce-message" : undefined}
          className="field h-auto py-3"
          placeholder="Por ejemplo: casa de 120 m² con tejado de teja, factura de 90 €/mes, queremos batería."
        />
        {errors.message ? (
          <p id="ce-message" className="field-error">
            {errors.message}
          </p>
        ) : null}
      </div>
      <div className="hidden" aria-hidden>
        <label>
          No rellenar
          <input name="empresa_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input id="c-acceptPrivacy" name="acceptPrivacy" type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--color-panel)]" aria-invalid={!!errors.acceptPrivacy} />
        <span>
          He leído la{" "}
          <Link href="/privacidad" className="font-semibold underline" target="_blank">
            política de privacidad
          </Link>{" "}
          y acepto que usen mis datos para responder a esta consulta.
        </span>
      </label>
      {errors.acceptPrivacy ? <p className="field-error">{errors.acceptPrivacy}</p> : null}
      {state.message ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
          {state.message}
        </p>
      ) : null}
      <button type="submit" className="btn btn-sol w-full sm:w-auto" disabled={pending}>
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-5" aria-hidden />}
        {pending ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
