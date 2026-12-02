"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { cart, useCart } from "@/lib/cart-store";
import { FREE_SHIPPING_FROM_CENTS, formatEUR, shippingFor } from "@/lib/money";

export function CartDrawer() {
  const { lines, open, subtotal } = useCart();

  // Al abrir, refresca precios desde el servidor por si han cambiado.
  useEffect(() => {
    if (!open || !lines.length) return;
    const ctrl = new AbortController();
    fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: lines.map((l) => l.productId) }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => json && cart.sync(json.products))
      .catch(() => {});
    return () => ctrl.abort();
    // Solo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const shipping = shippingFor(subtotal);
  const remaining = Math.max(0, FREE_SHIPPING_FROM_CENTS - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_FROM_CENTS) * 100);

  return (
    <Dialog.Root open={open} onOpenChange={(v) => (v ? cart.open() : cart.close())}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[70] bg-noche/60 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.aside
                data-lenis-prevent
                className="fixed inset-y-0 right-0 z-[71] flex w-full max-w-[28rem] flex-col bg-papel shadow-2xl"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 32, stiffness: 320 }}
              >
                <div className="flex items-center justify-between border-b border-linea px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4">
                  <Dialog.Title className="font-display text-2xl font-bold">Tu carrito</Dialog.Title>
                  <Dialog.Close className="grid size-11 place-items-center rounded-full hover:bg-dia" aria-label="Cerrar carrito">
                    <X className="size-5" aria-hidden />
                  </Dialog.Close>
                </div>

                {lines.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                    <div className="grid size-20 place-items-center rounded-full bg-dia">
                      <ShoppingBag className="size-8 text-panel" aria-hidden />
                    </div>
                    <p className="font-display text-xl font-bold">Tu carrito está vacío</p>
                    <p className="text-tinta-2">Empieza por un kit completo o busca la pieza que te falta.</p>
                    <Link href="/tienda?cat=kits-solares" className="btn btn-tinta" onClick={() => cart.close()}>
                      Ver kits solares
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="border-b border-linea px-5 py-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Truck className="size-4 text-hoja-texto" aria-hidden />
                        {remaining > 0 ? (
                          <span>
                            Te faltan <strong>{formatEUR(remaining)}</strong> para el envío gratis
                          </span>
                        ) : (
                          <span className="font-semibold text-hoja-texto">Tienes el envío gratis a la península</span>
                        )}
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-linea" aria-hidden>
                        <motion.div className="h-full rounded-full bg-hoja" initial={false} animate={{ width: `${progress}%` }} />
                      </div>
                    </div>
                    <ul className="flex-1 divide-y divide-linea overflow-y-auto px-5">
                      <AnimatePresence initial={false}>
                        {lines.map((l) => (
                          <motion.li
                            key={l.productId}
                            layout
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 40, height: 0, paddingBlock: 0 }}
                            className="flex gap-4 py-4"
                          >
                            <Link
                              href={`/producto/${l.slug}`}
                              onClick={() => cart.close()}
                              className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-linea"
                            >
                              {l.image ? <Image referrerPolicy="no-referrer" src={l.image} alt="" fill sizes="80px" className="object-contain p-1.5" /> : null}
                            </Link>
                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/producto/${l.slug}`}
                                onClick={() => cart.close()}
                                className="line-clamp-2 text-[0.9375rem] leading-snug font-medium hover:underline"
                              >
                                {l.name}
                              </Link>
                              <p className="mt-1 text-sm text-tinta-2">{formatEUR(l.priceCents)} / ud.</p>
                              <div className="mt-2 flex items-center justify-between">
                                <div className="flex items-center rounded-full ring-1 ring-linea">
                                  <button
                                    type="button"
                                    className="grid size-9 place-items-center rounded-full hover:bg-dia"
                                    onClick={() => cart.setQuantity(l.productId, l.quantity - 1)}
                                    aria-label={`Quitar una unidad de ${l.name}`}
                                  >
                                    <Minus className="size-4" aria-hidden />
                                  </button>
                                  <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                                    {l.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    className="grid size-9 place-items-center rounded-full hover:bg-dia disabled:opacity-40"
                                    onClick={() => cart.setQuantity(l.productId, l.quantity + 1)}
                                    disabled={l.quantity >= 99}
                                    aria-label={`Añadir una unidad de ${l.name}`}
                                  >
                                    <Plus className="size-4" aria-hidden />
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => cart.remove(l.productId)}
                                  className="grid size-9 place-items-center rounded-full text-tinta-2 hover:bg-red-50 hover:text-red-700"
                                  aria-label={`Eliminar ${l.name} del carrito`}
                                >
                                  <Trash2 className="size-4" aria-hidden />
                                </button>
                              </div>
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                    <div className="border-t border-linea px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                      <dl className="space-y-1.5 text-[0.9375rem]">
                        <div className="flex justify-between">
                          <dt className="text-tinta-2">Subtotal</dt>
                          <dd className="tabular-nums">{formatEUR(subtotal)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-tinta-2">Envío península</dt>
                          <dd className="tabular-nums">{shipping ? formatEUR(shipping) : "Gratis"}</dd>
                        </div>
                        <div className="flex justify-between pt-1 text-lg font-bold">
                          <dt>Total</dt>
                          <dd className="tabular-nums">{formatEUR(subtotal + shipping)}</dd>
                        </div>
                      </dl>
                      <p className="mt-1 text-xs text-tinta-2">IVA incluido. El precio final se confirma al pagar.</p>
                      <Link href="/checkout" onClick={() => cart.close()} className="btn btn-sol mt-4 w-full text-base">
                        Finalizar compra
                      </Link>
                    </div>
                  </>
                )}
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
