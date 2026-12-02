"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { requestReset, signIn, signInWithGoogle, signUp, updatePassword, type AuthState } from "@/lib/auth/actions";

function Field({
  name,
  label,
  type = "text",
  autoComplete,
  defaultValue,
  error,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  defaultValue?: string;
  error?: string;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div>
      <label htmlFor={`a-${name}`} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          id={`a-${name}`}
          name={name}
          type={isPassword && show ? "text" : type}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          aria-invalid={!!error}
          aria-describedby={error ? `ae-${name}` : undefined}
          className={`field ${isPassword ? "pr-12" : ""}`}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute top-1/2 right-1.5 grid size-10 -translate-y-1/2 place-items-center rounded-full text-tinta-2 hover:bg-dia"
            aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`ae-${name}`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Feedback({ state }: { state: AuthState }) {
  if (state.error)
    return (
      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="rounded-xl bg-hoja/10 px-4 py-3 text-sm text-tinta ring-1 ring-hoja/40">
        {state.ok}
      </p>
    );
  return null;
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" className="btn btn-tinta w-full text-base" disabled={pending}>
      {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

function GoogleButton({ next }: { next: string }) {
  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="next" value={next} />
      <button type="submit" className="btn btn-outline w-full text-base">
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
          <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9l3.7-2.8z" />
          <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
        </svg>
        Continuar con Google
      </button>
    </form>
  );
}

function Divider() {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-tinta-2">
      <span className="h-px flex-1 bg-linea" /> o con tu email <span className="h-px flex-1 bg-linea" />
    </div>
  );
}

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
  return (
    <>
      {notice ? (
        <p role="alert" className="mb-6 rounded-xl bg-sol/15 px-4 py-3 text-sm ring-1 ring-sol/40">
          {notice}
        </p>
      ) : null}
      <GoogleButton next={next} />
      <Divider />
      <form action={action} noValidate className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field name="email" label="Email" type="email" autoComplete="email" defaultValue={state.email} error={state.errors?.email} />
        <Field name="password" label="Contraseña" type="password" autoComplete="current-password" error={state.errors?.password} />
        <p className="text-right text-sm">
          <Link href="/recuperar" className="font-semibold text-panel hover:underline">
            He olvidado mi contraseña
          </Link>
        </p>
        <Feedback state={state} />
        <Submit pending={pending}>Entrar</Submit>
      </form>
      <p className="mt-6 text-center text-tinta-2">
        ¿Primera vez?{" "}
        <Link href={`/registro${next !== "/cuenta" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-panel hover:underline">
          Crea tu cuenta
        </Link>
      </p>
    </>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, {});
  if (state.ok) return <Feedback state={state} />;
  return (
    <>
      <GoogleButton next={next} />
      <Divider />
      <form action={action} noValidate className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field name="fullName" label="Nombre y apellidos" autoComplete="name" defaultValue={state.fullName} error={state.errors?.fullName} />
        <Field name="email" label="Email" type="email" autoComplete="email" defaultValue={state.email} error={state.errors?.email} />
        <Field name="password" label="Contraseña" type="password" autoComplete="new-password" error={state.errors?.password} />
        <p className="-mt-2 text-xs text-tinta-2">Mínimo 8 caracteres, con letras y números.</p>
        <Field name="confirm" label="Repite la contraseña" type="password" autoComplete="new-password" error={state.errors?.confirm} />
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input name="acceptPrivacy" type="checkbox" defaultChecked={state.acceptPrivacy} className="mt-0.5 size-5 shrink-0 accent-[var(--color-panel)]" aria-invalid={!!state.errors?.acceptPrivacy} />
          <span>
            Acepto la{" "}
            <Link href="/privacidad" target="_blank" className="font-semibold underline">
              política de privacidad
            </Link>
            .
          </span>
        </label>
        {state.errors?.acceptPrivacy ? <p className="field-error">{state.errors.acceptPrivacy}</p> : null}
        <Feedback state={state} />
        <Submit pending={pending}>Crear cuenta</Submit>
      </form>
      <p className="mt-6 text-center text-tinta-2">
        ¿Ya tienes cuenta?{" "}
        <Link href="/entrar" className="font-semibold text-panel hover:underline">
          Entra
        </Link>
      </p>
    </>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestReset, {});
  return (
    <form action={action} noValidate className="space-y-4">
      <Field name="email" label="Email de tu cuenta" type="email" autoComplete="email" defaultValue={state.email} error={state.errors?.email} />
      <Feedback state={state} />
      <Submit pending={pending}>Enviar enlace</Submit>
      <p className="text-center text-sm">
        <Link href="/entrar" className="font-semibold text-panel hover:underline">
          Volver a entrar
        </Link>
      </p>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, {});
  return (
    <form action={action} noValidate className="space-y-4">
      <Field name="password" label="Contraseña nueva" type="password" autoComplete="new-password" error={state.errors?.password} />
      <Field name="confirm" label="Repite la contraseña" type="password" autoComplete="new-password" error={state.errors?.confirm} />
      <Feedback state={state} />
      <Submit pending={pending}>Guardar contraseña</Submit>
    </form>
  );
}
