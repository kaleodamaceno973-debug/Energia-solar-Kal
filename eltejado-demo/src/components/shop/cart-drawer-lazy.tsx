"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useCart } from "@/lib/cart-store";

// El cajón del carrito (y Framer Motion) solo se descarga la primera vez que se abre.
const CartDrawer = dynamic(() => import("@/components/shop/cart-drawer").then((m) => m.CartDrawer), { ssr: false });

export function CartDrawerLazy() {
  const { open } = useCart();
  const [wanted, setWanted] = useState(false);
  if (open && !wanted) setWanted(true);
  return wanted ? <CartDrawer /> : null;
}
