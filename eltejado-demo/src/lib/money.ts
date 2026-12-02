const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2 });
const eurRound = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** 192000 -> "1.920,00 €" */
export function formatEUR(cents: number | null | undefined): string {
  if (cents == null) return "Consultar precio";
  return eur.format(cents / 100);
}

/** 192000 -> "1.920 €" */
export function formatEURRound(cents: number): string {
  return eurRound.format(Math.round(cents / 100));
}

export function discountPercent(price: number | null, regular: number | null): number | null {
  if (!price || !regular || regular <= price) return null;
  return Math.round((1 - price / regular) * 100);
}

// Envío: gratis desde 1.000 € (como en la tienda real); si no, tarifa plana peninsular.
export const FREE_SHIPPING_FROM_CENTS = 100_000;
export const FLAT_SHIPPING_CENTS = 1_990;

export function shippingFor(subtotalCents: number): number {
  if (subtotalCents <= 0) return 0;
  return subtotalCents >= FREE_SHIPPING_FROM_CENTS ? 0 : FLAT_SHIPPING_CENTS;
}
