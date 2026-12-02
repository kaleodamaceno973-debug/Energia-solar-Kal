"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const KEY = "ets-cookies-v1";
type Choice = "all" | "necessary";

/** Aviso de cookies (RGPD/LOPDGDD). La web solo usa cookies técnicas; analítica queda opcional. */
export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(KEY);
    } catch {
      /* almacenamiento bloqueado */
    }
    if (!stored) {
      const t = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  const choose = (c: Choice) => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ choice: c, at: new Date().toISOString() }));
    } catch {
      /* ignorar */
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="dialog"
          aria-live="polite"
          aria-label="Aviso de cookies"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-3 bottom-3 z-[55] mx-auto max-w-xl rounded-3xl bg-marino p-4 text-white shadow-2xl ring-1 ring-white/10 sm:bottom-5 sm:p-6"
        >
          <p className="text-sm leading-relaxed text-white/85 sm:text-[0.9375rem]">
            Usamos cookies técnicas para el carrito y la sesión. Con tu permiso, también de estadística.{" "}<Link href="/cookies" className="underline underline-offset-2 hover:text-sol-claro">Más información sobre cookies</Link>
          </p>
          <div className="mt-3 flex gap-2 sm:mt-4">
            <button type="button" className="btn btn-sol min-h-11 flex-1 px-3 text-sm sm:text-base" onClick={() => choose("all")}>
              Aceptar todas
            </button>
            <button type="button" className="btn btn-ghost-light min-h-11 flex-1 px-3 text-sm sm:text-base" onClick={() => choose("necessary")}>
              Solo las necesarias
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
