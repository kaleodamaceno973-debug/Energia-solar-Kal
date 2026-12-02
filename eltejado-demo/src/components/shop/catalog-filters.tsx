"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { SORTS, type SortKey } from "@/lib/catalog-shared";

type Cat = { slug: string; name: string; total: number };
type Brand = { brand: string; total: number };

export function CatalogToolbar({ total }: { total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  // Mantén el campo sincronizado si cambia la URL (botón atrás, enlaces).
  const urlQ = params.get("q") ?? "";
  const [lastUrlQ, setLastUrlQ] = useState(urlQ);
  if (urlQ !== lastUrlQ) {
    setLastUrlQ(urlQ);
    setQ(urlQ);
  }

  useEffect(() => {
    const term = q.trim();
    if (term === (params.get("q") ?? "")) return;
    const t = setTimeout(() => {
      const next = new URLSearchParams(params.toString());
      if (term) next.set("q", term);
      else next.delete("q");
      next.delete("pagina");
      startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
    }, 280);
    return () => clearTimeout(t);
  }, [q, params, pathname, router]);

  const setSort = (value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === "relevancia") next.delete("orden");
    else next.set("orden", value);
    next.delete("pagina");
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <label className="relative flex-1">
        <span className="sr-only">Buscar en la tienda</span>
        {pending ? (
          <Loader2 className="absolute top-1/2 left-4 size-5 -translate-y-1/2 animate-spin text-tinta-2" aria-hidden />
        ) : (
          <Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-tinta-2" aria-hidden />
        )}
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Busca por modelo, marca o potencia"
          className="field pl-12"
        />
      </label>
      <div className="flex items-center gap-3">
        <p className="shrink-0 text-sm text-tinta-2" aria-live="polite">
          {total.toLocaleString("es-ES")} {total === 1 ? "producto" : "productos"}
        </p>
        <label className="sr-only" htmlFor="orden">
          Ordenar
        </label>
        <select
          id="orden"
          value={params.get("orden") ?? "relevancia"}
          onChange={(e) => setSort(e.target.value)}
          className="field w-auto min-w-0 flex-1 pr-8 sm:flex-none"
        >
          {(Object.keys(SORTS) as SortKey[]).map((k) => (
            <option key={k} value={k}>
              {SORTS[k]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function CatalogFilters({ categories, brands }: { categories: Cat[]; brands: Brand[] }) {
  const [open, setOpen] = useState(false);
  const params = useSearchParams();
  const active = ["cat", "marca", "min", "max", "stock", "oferta"].filter((k) => params.get(k)).length;

  return (
    <>
      <div className="lg:hidden">
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="btn btn-outline w-full">
            <SlidersHorizontal className="size-5" aria-hidden /> Filtros{active ? ` (${active})` : ""}
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[70] bg-noche/60" />
            <Dialog.Content
              className="fixed inset-x-0 bottom-0 z-[71] max-h-[88dvh] overflow-y-auto rounded-t-[1.75rem] bg-papel px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
              aria-describedby={undefined}
              data-lenis-prevent
            >
              <div className="mb-4 flex items-center justify-between">
                <Dialog.Title className="font-display text-2xl font-bold">Filtros</Dialog.Title>
                <Dialog.Close className="grid size-11 place-items-center rounded-full hover:bg-dia" aria-label="Cerrar filtros">
                  <X className="size-5" aria-hidden />
                </Dialog.Close>
              </div>
              <FilterPanel categories={categories} brands={brands} onDone={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      <aside className="hidden lg:block" aria-label="Filtros">
        <FilterPanel categories={categories} brands={brands} />
      </aside>
    </>
  );
}

function FilterPanel({ categories, brands, onDone }: { categories: Cat[]; brands: Brand[]; onDone?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();
  const [min, setMin] = useState(params.get("min") ?? "");
  const [max, setMax] = useState(params.get("max") ?? "");

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("pagina");
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  const cat = params.get("cat");
  const marca = params.get("marca");

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 font-sans text-base font-bold tracking-normal">Categoría</h2>
        <ul className="space-y-0.5">
          <li>
            <button
              type="button"
              onClick={() => update({ cat: null, marca: null })}
              className={`flex w-full justify-between rounded-xl px-3 py-2 text-left text-[0.9375rem] ${!cat ? "bg-marino font-semibold text-white" : "hover:bg-dia"}`}
            >
              Todo el catálogo
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => update({ cat: c.slug, marca: null })}
                aria-pressed={cat === c.slug}
                className={`flex w-full justify-between gap-2 rounded-xl px-3 py-2 text-left text-[0.9375rem] ${
                  cat === c.slug ? "bg-marino font-semibold text-white" : "hover:bg-dia"
                }`}
              >
                <span>{c.name}</span>
                <span className={cat === c.slug ? "text-white/70" : "text-tinta-2"}>{c.total}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {brands.length ? (
        <section>
          <h2 className="mb-3 font-sans text-base font-bold tracking-normal">Marca</h2>
          <div className="flex flex-wrap gap-2">
            {brands.map((b) => (
              <button
                key={b.brand}
                type="button"
                onClick={() => update({ marca: marca === b.brand ? null : b.brand })}
                aria-pressed={marca === b.brand}
                className={`rounded-full px-3.5 py-1.5 text-sm ring-1 transition ${
                  marca === b.brand ? "bg-sol font-semibold text-noche ring-sol" : "ring-linea hover:ring-tinta"
                }`}
              >
                {b.brand} <span className="opacity-60">{b.total}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="mb-3 font-sans text-base font-bold tracking-normal">Precio (€)</h2>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const a = min.trim() && Number(min) >= 0 ? String(Math.floor(Number(min))) : null;
            const b = max.trim() && Number(max) >= 0 ? String(Math.ceil(Number(max))) : null;
            update({ min: a, max: b });
            onDone?.();
          }}
        >
          <label className="flex-1">
            <span className="text-sm text-tinta-2">Desde</span>
            <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} className="field mt-1" placeholder="0" />
          </label>
          <label className="flex-1">
            <span className="text-sm text-tinta-2">Hasta</span>
            <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} className="field mt-1" placeholder="10000" />
          </label>
          <button type="submit" className="btn btn-tinta shrink-0 px-4">
            Aplicar
          </button>
        </form>
      </section>

      <section className="space-y-3">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-[var(--color-panel)]"
            checked={params.get("stock") === "1"}
            onChange={(e) => update({ stock: e.target.checked ? "1" : null })}
          />
          Solo en stock
        </label>
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-[var(--color-panel)]"
            checked={params.get("oferta") === "1"}
            onChange={(e) => update({ oferta: e.target.checked ? "1" : null })}
          />
          Solo ofertas
        </label>
      </section>

      <div className="flex gap-2">
        <button
          type="button"
          className="btn btn-outline flex-1"
          onClick={() => {
            setMin("");
            setMax("");
            startTransition(() => router.replace(pathname, { scroll: false }));
            onDone?.();
          }}
        >
          Quitar filtros
        </button>
        {onDone ? (
          <button type="button" className="btn btn-sol flex-1" onClick={onDone}>
            Ver resultados
          </button>
        ) : null}
      </div>
    </div>
  );
}
