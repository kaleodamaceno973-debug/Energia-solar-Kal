import "server-only";
import { z } from "zod";

const schema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(10),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().default("El Tejado Solar <onboarding@resend.dev>"),
  ADMIN_NOTIFY_EMAIL: z.string().optional(),
});

let cached: z.infer<typeof schema> | null = null;

export function serverEnv() {
  cached ??= schema.parse(process.env);
  return cached;
}
