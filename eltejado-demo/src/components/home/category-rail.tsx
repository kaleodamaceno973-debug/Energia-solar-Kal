"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { formatEURRound } from "@/lib/money";

type Cat = { slug: string; name: string; total: number; min_price: number | null };

// Dibujo de línea para cada familia (mismo trazo que el esquema de la home)
const ICONS: Record<string, React.ReactNode> = {
  "kits-solares": <path d="M8 40 L32 20 L56 40 M14 36 V56 H50 V36 M30 30 l14 11 M36 26 l14 11" />,
  "paneles-solares": <path d="M10 18 H54 L58 50 H6 Z M21 18 L19 50 M32 18 V50 M43 18 L45 50 M8 34 H56" />,
  inversores: <path d="M16 10 H48 V54 H16 Z M22 16 H42 V28 H22 Z M22 36 H42 M22 44 H34" />,
  baterias: <path d="M18 14 H46 V56 H18 Z M26 14 V8 H38 V14 M24 44 H40 M24 34 H40 M24 24 H40" />,
  estructuras: <path d="M8 52 H56 M14 52 L30 18 L50 52 M30 18 V52 M20 40 H44" />,
  reguladores: <path d="M12 16 H52 V48 H12 Z M20 24 H36 V34 H20 Z M44 26 V38 M18 42 H46" />,
  camper: <path d="M6 44 V24 H40 L52 32 H58 V44 Z M18 50 a5 5 0 1 0 0.1 0 M46 50 a5 5 0 1 0 0.1 0 M12 18 H36" />,
  cargadores: <path d="M20 8 H40 V40 H20 Z M26 16 H34 M40 24 H48 V48 a6 6 0 0 1 -12 0 V44 M28 22 l-4 8 h8 l-4 8" />,
  bombeo: <path d="M14 50 H50 M20 50 V24 H44 V50 M32 24 V10 M24 34 c4 -4 12 -4 16 0 M24 42 c4 -4 12 -4 16 0" />,
  generadores: <path d="M32 56 V28 M32 28 L18 12 M32 28 L50 22 M32 28 L28 50 M24 56 H40" />,
  climatizacion: <path d="M8 16 H56 V34 H8 Z M14 28 H50 M20 44 c0 6 6 6 6 12 M32 44 c0 6 6 6 6 12" />,
  "material-electrico": <path d="M24 8 V22 M40 8 V22 M18 22 H46 V34 a14 14 0 0 1 -28 0 Z M32 48 V58" />,
  servicios: <path d="M14 50 L36 28 M40 12 a10 10 0 1 1 12 12 l-8 -2 l-2 -8 Z M10 54 l6 -6" />,
};

export function CategoryRail({ categories }: { categories: Cat[] }) {
  const scroller = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 640), behavior: "smooth" });
  };

  // Inclinación 3D siguiendo el puntero (solo en dispositivos con ratón)
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const onLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="relative">
      <div className="mb-6 hidden justify-end gap-2 sm:flex">
        <button type="button" onClick={() => scrollBy(-1)} className="grid size-12 place-items-center rounded-full ring-1 ring-linea hover:bg-white" aria-label="Categorías anteriores">
          <ArrowLeft className="size-5" aria-hidden />
        </button>
        <button type="button" onClick={() => scrollBy(1)} className="grid size-12 place-items-center rounded-full ring-1 ring-linea hover:bg-white" aria-label="Más categorías">
          <ArrowRight className="size-5" aria-hidden />
        </button>
      </div>
      <div
        ref={scroller}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-4 pb-4 [scrollbar-width:none] sm:-mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        data-lenis-prevent-wheel
      >
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/tienda?cat=${c.slug}`}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            className="group relative flex h-[19rem] w-[15.5rem] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[1.75rem] bg-marino p-6 text-white [perspective:800px] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] transition-transform duration-300 ease-out will-change-transform sm:w-[17rem]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: "radial-gradient(260px circle at var(--gx,50%) var(--gy,50%), rgb(255 210 63 / 0.22), transparent 60%)" }}
            />
            <span aria-hidden className="cells absolute inset-0 opacity-50" />
            <svg viewBox="0 0 64 64" className="relative size-16 text-sol-claro" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {ICONS[c.slug] ?? ICONS["material-electrico"]}
            </svg>
            <span className="relative">
              <span className="block font-display text-2xl leading-tight font-bold">{c.name}</span>
              <span className="mt-2 block text-sm text-white/65">
                {c.total} productos{c.min_price ? ` · desde ${formatEURRound(c.min_price)}` : ""}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
