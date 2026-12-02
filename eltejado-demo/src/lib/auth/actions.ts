"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, loginSchema, newPasswordSchema, registerSchema } from "@/lib/validation";
import { safeNext } from "@/lib/auth/safe-next";
import { siteUrl } from "@/lib/env";

export type AuthState = { error?: string; errors?: Record<string, string>; ok?: string; email?: string; fullName?: string; acceptPrivacy?: boolean };

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "");
  const parsed = loginSchema.safeParse({ email, password: form.get("password") });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), email };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Email o contraseña incorrectos.", email };
  redirect(safeNext(form.get("next")));
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "");
  const parsed = registerSchema.safeParse({
    fullName: form.get("fullName"),
    email,
    password: form.get("password"),
    confirm: form.get("confirm"),
    acceptPrivacy: form.get("acceptPrivacy") === "on",
  });
  // React 19 vacía el formulario tras la acción: devolvemos lo escrito (salvo contraseñas).
  const keep = { email, fullName: String(form.get("fullName") ?? ""), acceptPrivacy: form.get("acceptPrivacy") === "on" };
  if (!parsed.success) return { errors: fieldErrors(parsed.error), ...keep };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName }, emailRedirectTo: `${siteUrl}/auth/callback?next=/cuenta` },
  });
  if (error) {
    if (/registered|exists/i.test(error.message)) return { error: "Ya existe una cuenta con ese email. Entra o recupera la contraseña.", ...keep };
    return { error: "No hemos podido crear la cuenta. Inténtalo de nuevo.", ...keep };
  }
  // Si el proyecto exige confirmar el email, no hay sesión todavía.
  if (!data.session) return { ok: `Te hemos enviado un email a ${parsed.data.email} para confirmar la cuenta.` };
  redirect(safeNext(form.get("next")));
}

export async function signInWithGoogle(form: FormData) {
  const supabase = await createClient();
  const next = safeNext(form.get("next"));
  const origin = (await headers()).get("origin") ?? siteUrl;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect(`/entrar?error=google`);
  redirect(data.url);
}

export async function requestReset(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "");
  const parsed = z.email("Escribe un email válido").safeParse(email);
  if (!parsed.success) return { errors: { email: "Escribe un email válido" }, email };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${siteUrl}/auth/callback?next=/nueva-contrasena` });
  // Misma respuesta exista o no la cuenta, para no revelar qué emails están registrados.
  return { ok: "Si hay una cuenta con ese email, te llegará un enlace para crear una contraseña nueva." };
}

export async function updatePassword(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = newPasswordSchema.safeParse({ password: form.get("password"), confirm: form.get("confirm") });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "El enlace ha caducado. Pide uno nuevo desde «He olvidado mi contraseña»." };
  redirect("/cuenta?contrasena=1");
}
