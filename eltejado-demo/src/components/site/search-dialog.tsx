"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, Search, X } from "lucide-react";
import { formatEUR } from "@/lib/money";

type Result = { id: number; slug: string; name: string; brand: string | null; price_cents: number | null; image: string | null };

const SUGGESTIONS = ["Deye 6 kW", "batería litio 48V", "panel bifacial", "kit camper", "Victron MultiPlus", "Huawei"];

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [active, setActive] = useState(-1);
  const listId = useId();
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      abortRef.current?.abort();
      return;
    }
    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setStatus("loading");
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error();
        const json = (await res.json()) as { results: Result[] };
        setResults(json.results);
        setActive(-1);
        setStatus("idle");
      } catch (err) {
        if ((err as Error).name !== "AbortError") setStatus("error");
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [q]);

  const showResults = q.trim().length >= 2;

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showResults) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && results[active]) go(`/producto/${results[active].slug}`);
      else go(`/tienda?q=${encodeURIComponent(q.trim())}`);
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) {
          setQ("");
          setResults([]);
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-noche/70 backdrop-blur-sm data-[state=open]:animate-in" />
        <Dialog.Content
          className="fixed inset-x-0 top-0 z-[61] mx-auto w-full max-w-2xl p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:top-[10vh]"
          aria-describedby={undefined}
          data-lenis-prevent
        >
          <div className="overflow-hidden rounded-3xl bg-papel shadow-2xl">
            <Dialog.Title className="sr-only">Buscar productos</Dialog.Title>
            <div className="flex items-center gap-3 border-b border-linea px-5">
              {status === "loading" ? (
                <Loader2 className="size-5 shrink-0 animate-spin text-tinta-2" aria-hidden />
              ) : (
                <Search className="size-5 shrink-0 text-tinta-2" aria-hidden />
              )}
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Busca un panel, inversor, batería, marca…"
                className="h-16 w-full bg-transparent text-lg outline-none placeholder:text-tinta-2/60"
                role="combobox"
                aria-expanded={showResults}
                aria-controls={listId}
                aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
                aria-label="Buscar productos"
              />
              <Dialog.Close className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-dia" aria-label="Cerrar búsqueda">
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>
            <div className="max-h-[min(60vh,32rem)] overflow-y-auto p-2" id={listId} role="listbox" aria-label="Resultados">
              {!showResults ? (
                <div className="p-4">
                  <p className="mb-3 text-sm text-tinta-2">Búsquedas frecuentes</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} type="button" onClick={() => setQ(s)} className="rounded-full bg-dia px-3.5 py-2 text-sm hover:bg-linea">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : status === "error" ? (
                <p className="p-6 text-center text-tinta-2">No se pudo buscar. Comprueba tu conexión y vuelve a intentarlo.</p>
              ) : results.length === 0 && status === "idle" ? (
                <p className="p-6 text-center text-tinta-2">
                  No hay productos con «{q.trim()}». Prueba con la marca o la potencia (por ejemplo «Deye 5 kW»).
                </p>
              ) : (
                <ul>
                  {results.map((r, i) => (
                    <li key={r.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                      <Link
                        href={`/producto/${r.slug}`}
                        onClick={() => onOpenChange(false)}
                        className={`flex items-center gap-4 rounded-2xl p-2.5 transition ${i === active ? "bg-dia" : "hover:bg-dia"}`}
                      >
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-linea">
                          {r.image ? <Image referrerPolicy="no-referrer" src={r.image} alt="" fill sizes="56px" className="object-contain p-1" /> : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-[0.9375rem] leading-snug font-medium">{r.name}</p>
                          {r.brand ? <p className="text-sm text-tinta-2">{r.brand}</p> : null}
                        </div>
                        <p className="shrink-0 font-semibold">{formatEUR(r.price_cents)}</p>
                      </Link>
                    </li>
                  ))}
                  {results.length ? (
                    <li>
                      <button
                        type="button"
                        onClick={() => go(`/tienda?q=${encodeURIComponent(q.trim())}`)}
                        className="mt-1 w-full rounded-2xl p-3 text-center text-[0.9375rem] font-semibold text-panel hover:bg-dia"
                      >
                        Ver todos los resultados de «{q.trim()}»
                      </button>
                    </li>
                  ) : null}
                </ul>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
