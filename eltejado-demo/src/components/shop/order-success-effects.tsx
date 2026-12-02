"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { cart } from "@/lib/cart-store";

/** Vacía el carrito tras un pago y, si el webhook aún no ha llegado, vuelve a consultar unos segundos. */
export function OrderSuccessEffects({ paid, waiting }: { paid: boolean; waiting: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (paid) cart.clear();
  }, [paid]);
  useEffect(() => {
    if (!waiting) return;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      router.refresh();
      if (n >= 10) clearInterval(id);
    }, 3000);
    return () => clearInterval(id);
  }, [waiting, router]);
  return null;
}
