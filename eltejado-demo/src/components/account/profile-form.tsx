"use client";

import { useActionState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateProfile, type ProfileState } from "@/app/(site)/cuenta/actions";

type Profile = { fullName: string; phone: string; address: string; city: string; postalCode: string };

export function ProfileForm({ profile, email }: { profile: Profile; email: string }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  useEffect(() => {
    if (state.ok) toast.success("Datos guardados");
    if (state.error) toast.error(state.error);
  }, [state]);

  const f = (name: keyof Profile, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`p-${name}`} className="label">
        {label}
      </label>
      <input id={`p-${name}`} name={name} defaultValue={state.values?.[name] ?? profile[name]} className="field" aria-invalid={!!state.errors?.[name]} {...extra} />
      {state.errors?.[name] ? <p className="field-error">{state.errors[name]}</p> : null}
    </div>
  );

  return (
    <section aria-labelledby="perfil" className="rounded-[1.75rem] bg-white p-5 ring-1 ring-linea sm:p-7">
      <h2 id="perfil" className="font-display text-2xl font-bold">
        Mis datos
      </h2>
      <p className="mt-1 text-sm text-tinta-2">Los usamos para rellenar el checkout. Email: {email}</p>
      <form action={action} noValidate className="mt-5 space-y-4">
        {f("fullName", "Nombre y apellidos", { autoComplete: "name" })}
        {f("phone", "Teléfono", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
        {f("address", "Dirección", { autoComplete: "street-address" })}
        <div className="grid grid-cols-[1fr_8rem] gap-3">
          {f("city", "Localidad", { autoComplete: "address-level2" })}
          {f("postalCode", "C. postal", { autoComplete: "postal-code", inputMode: "numeric" })}
        </div>
        <button type="submit" className="btn btn-tinta w-full" disabled={pending}>
          {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
          Guardar cambios
        </button>
      </form>
    </section>
  );
}
