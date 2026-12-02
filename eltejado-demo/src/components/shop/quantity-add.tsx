"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import type { CartLine } from "@/lib/cart-store";

export function QuantityAdd({ product }: { product: Omit<CartLine, "quantity"> }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex h-[3.25rem] items-center justify-between rounded-full ring-1 ring-linea sm:justify-start">
        <button type="button" className="grid size-[3.25rem] place-items-center rounded-full hover:bg-dia disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Quitar una unidad">
          <Minus className="size-4" aria-hidden />
        </button>
        <label className="sr-only" htmlFor="qty">
          Cantidad
        </label>
        <input
          id="qty"
          inputMode="numeric"
          value={qty}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/\D/g, ""));
            setQty(Number.isFinite(n) ? Math.min(99, Math.max(1, n)) : 1);
          }}
          className="w-12 bg-transparent text-center font-semibold tabular-nums outline-none"
        />
        <button type="button" className="grid size-[3.25rem] place-items-center rounded-full hover:bg-dia disabled:opacity-40" onClick={() => setQty((q) => Math.min(99, q + 1))} disabled={qty >= 99} aria-label="Añadir una unidad">
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
      <AddToCartButton product={product} quantity={qty} />
    </div>
  );
}
