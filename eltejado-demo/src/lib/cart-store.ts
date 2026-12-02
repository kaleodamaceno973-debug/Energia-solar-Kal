"use client";

import { useSyncExternalStore } from "react";

// Carrito en el navegador. Guarda solo id + cantidad (+ datos para mostrar);
// el precio que se cobra se recalcula SIEMPRE en el servidor.

export type CartLine = {
  productId: number;
  slug: string;
  name: string;
  image: string | null;
  priceCents: number;
  quantity: number;
};

type State = { lines: CartLine[]; open: boolean };

const KEY = "ets-cart-v1";
const listeners = new Set<() => void>();
let state: State = { lines: [], open: false };
let hydrated = false;

function load() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CartLine[];
      if (Array.isArray(parsed)) state = { ...state, lines: parsed.filter((l) => l && l.productId && l.quantity > 0) };
    }
  } catch {
    // almacenamiento bloqueado: el carrito vive solo en memoria
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    try {
      state = { ...state, lines: e.newValue ? (JSON.parse(e.newValue) as CartLine[]) : [] };
      emit();
    } catch {
      /* ignorar */
    }
  });
}

function emit() {
  listeners.forEach((l) => l());
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (next.lines) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state.lines));
    } catch {
      /* ignorar */
    }
  }
  emit();
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const SERVER_STATE: State = { lines: [], open: false };

export function useCart() {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
  const count = snapshot.lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = snapshot.lines.reduce((n, l) => n + l.priceCents * l.quantity, 0);
  return { ...snapshot, count, subtotal };
}

export const cart = {
  add(line: Omit<CartLine, "quantity">, quantity = 1) {
    load();
    const existing = state.lines.find((l) => l.productId === line.productId);
    const lines = existing
      ? state.lines.map((l) => (l.productId === line.productId ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l))
      : [...state.lines, { ...line, quantity: Math.min(99, quantity) }];
    set({ lines, open: true });
  },
  setQuantity(productId: number, quantity: number) {
    const q = Math.max(0, Math.min(99, Math.floor(quantity)));
    set({
      lines: q === 0 ? state.lines.filter((l) => l.productId !== productId) : state.lines.map((l) => (l.productId === productId ? { ...l, quantity: q } : l)),
    });
  },
  remove(productId: number) {
    set({ lines: state.lines.filter((l) => l.productId !== productId) });
  },
  /** Actualiza precios/nombres con los datos reales del servidor. */
  sync(products: { id: number; name: string; price_cents: number | null; image: string | null; slug: string }[]) {
    const byId = new Map(products.map((p) => [p.id, p]));
    const lines = state.lines
      .filter((l) => byId.get(l.productId)?.price_cents != null)
      .map((l) => {
        const p = byId.get(l.productId)!;
        return { ...l, name: p.name, slug: p.slug, image: p.image, priceCents: p.price_cents! };
      });
    const changed = JSON.stringify(lines) !== JSON.stringify(state.lines);
    if (changed) set({ lines });
    return changed;
  },
  clear() {
    set({ lines: [] });
  },
  open() {
    set({ open: true });
  },
  close() {
    set({ open: false });
  },
};
