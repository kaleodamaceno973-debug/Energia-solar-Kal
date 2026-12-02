import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

function pagesToShow(current: number, total: number) {
  const set = new Set([1, total, current - 1, current, current + 1]);
  return [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
}

export function Pagination({ page, pages, params }: { page: number; pages: number; params: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== "pagina") sp.set(k, v);
    if (p > 1) sp.set("pagina", String(p));
    const s = sp.toString();
    return `/tienda${s ? `?${s}` : ""}`;
  };
  const list = pagesToShow(page, pages);
  const base = "grid size-11 place-items-center rounded-full text-[0.9375rem] font-semibold";

  return (
    <nav aria-label="Paginación" className="mt-12 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={href(page - 1)} className={`${base} ring-1 ring-linea hover:bg-dia`} aria-label="Página anterior">
          <ChevronLeft className="size-5" aria-hidden />
        </Link>
      ) : null}
      {list.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - list[i - 1] > 1 ? <span className="px-1 text-tinta-2">…</span> : null}
          {p === page ? (
            <span aria-current="page" className={`${base} bg-marino text-white`}>
              {p}
            </span>
          ) : (
            <Link href={href(p)} className={`${base} hover:bg-dia`}>
              {p}
            </Link>
          )}
        </span>
      ))}
      {page < pages ? (
        <Link href={href(page + 1)} className={`${base} ring-1 ring-linea hover:bg-dia`} aria-label="Página siguiente">
          <ChevronRight className="size-5" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
