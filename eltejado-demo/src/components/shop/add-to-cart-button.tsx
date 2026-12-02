"use client";

import { useState } from "react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { cart, type CartLine } from "@/lib/cart-store";

export function AddToCartButton({
  product,
  quantity = 1,
  compact = false,
}: {
  product: Omit<CartLine, "quantity">;
  quantity?: number;
  compact?: boolean;
}) {
  const [added, setAdded] = useState(false);

  const onClick = () => {
    cart.add(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-sol text-noche transition hover:bg-sol-claro active:scale-95"
        aria-label={`Añadir ${product.name} al carrito`}
      >
        {added ? <Check className="size-5" aria-hidden /> : <Plus className="size-5" aria-hidden />}
      </button>
    );
  }

  return (
    <button type="button" onClick={onClick} className="btn btn-sol w-full text-base sm:w-auto sm:min-w-56">
      {added ? <Check className="size-5" aria-hidden /> : <ShoppingBag className="size-5" aria-hidden />}
      {added ? "Añadido al carrito" : "Añadir al carrito"}
    </button>
  );
}
