import { z } from "zod";

// Esquemas compartidos entre el navegador y el servidor.

export const cartLineSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1, "Mínimo 1 unidad").max(99, "Máximo 99 unidades"),
});

const phoneRegex = /^[+()\d\s-]{9,20}$/;
const postalRegex = /^\d{5}$/;

export const checkoutSchema = z.object({
  items: z.array(cartLineSchema).min(1, "Tu carrito está vacío").max(60),
  email: z.email("Escribe un email válido"),
  fullName: z.string().trim().min(3, "Escribe tu nombre y apellidos").max(120),
  phone: z.string().trim().regex(phoneRegex, "Escribe un teléfono válido"),
  address: z.string().trim().min(5, "Escribe la dirección de entrega").max(200),
  city: z.string().trim().min(2, "Escribe la localidad").max(80),
  postalCode: z.string().trim().regex(postalRegex, "El código postal tiene 5 cifras"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  acceptTerms: z.literal(true, { error: "Debes aceptar las condiciones de compra" }),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const loginSchema = z.object({
  email: z.email("Escribe un email válido"),
  password: z.string().min(8, "La contraseña tiene al menos 8 caracteres"),
});

export const passwordSchema = z
  .string()
  .min(8, "Usa al menos 8 caracteres")
  .max(72, "Máximo 72 caracteres")
  .regex(/[A-Za-z]/, "Incluye al menos una letra")
  .regex(/\d/, "Incluye al menos un número");

export const newPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Las contraseñas no coinciden" });

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, "Escribe tu nombre").max(120),
    email: z.email("Escribe un email válido"),
    password: passwordSchema,
    confirm: z.string(),
    acceptPrivacy: z.literal(true, { error: "Debes aceptar la política de privacidad" }),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Las contraseñas no coinciden" });

export const profileSchema = z.object({
  fullName: z.string().trim().min(3, "Escribe tu nombre").max(120),
  phone: z.string().trim().regex(phoneRegex, "Escribe un teléfono válido").or(z.literal("")),
  address: z.string().trim().max(200),
  city: z.string().trim().max(80),
  postalCode: z.string().trim().regex(postalRegex, "El código postal tiene 5 cifras").or(z.literal("")),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre").max(120),
  email: z.email("Escribe un email válido"),
  phone: z.string().trim().regex(phoneRegex, "Escribe un teléfono válido").or(z.literal("")),
  message: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 caracteres)").max(3000),
  acceptPrivacy: z.literal(true, { error: "Debes aceptar la política de privacidad" }),
});

const euros = z.coerce
  .number({ error: "Escribe un precio" })
  .min(0, "El precio no puede ser negativo")
  .max(1_000_000);

export const productFormSchema = z
  .object({
    name: z.string().trim().min(3, "Escribe el nombre").max(250),
    slug: z
      .string()
      .trim()
      .min(3)
      .max(100)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Solo minúsculas, números y guiones"),
    sku: z.string().trim().max(80).optional().or(z.literal("")),
    brand: z.string().trim().max(80).optional().or(z.literal("")),
    categoryId: z.coerce.number().int().positive("Elige una categoría"),
    price: euros.optional().or(z.literal("")),
    regularPrice: euros.optional().or(z.literal("")),
    stockStatus: z.enum(["in_stock", "backorder", "out_of_stock"]),
    shortDescription: z.string().trim().max(600).optional().or(z.literal("")),
    description: z.string().trim().max(60000).optional().or(z.literal("")),
    images: z.array(z.url()).max(12),
    active: z.boolean(),
    featured: z.boolean(),
  })
  .refine(
    (v) => v.price === "" || v.price === undefined || v.regularPrice === "" || v.regularPrice === undefined || v.regularPrice >= v.price,
    { path: ["regularPrice"], message: "El precio anterior debe ser mayor que el actual" },
  );
export type ProductFormInput = z.input<typeof productFormSchema>;

export const ORDER_STATUSES = ["pending", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const orderStatusSchema = z.enum(ORDER_STATUSES);

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pendiente de pago",
  paid: "Pagado",
  processing: "Preparando",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
};

/** Devuelve { campo: "mensaje" } con el primer error de cada campo. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    out[key] ??= issue.message;
  }
  return out;
}
