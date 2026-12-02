import Link from "next/link";
import { ChevronRight } from "lucide-react";

type Crumb = { href?: string; label: string };

/** Cabecera de las páginas interiores: cielo de madrugada con el arco del sol trazado. */
export function PageHero({
  title,
  lead,
  crumbs = [],
  children,
}: {
  title: string;
  lead?: string;
  crumbs?: Crumb[];
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-noche pt-10 pb-12 text-white sm:pt-14 sm:pb-16">
      <svg
        className="pointer-events-none absolute -right-24 -bottom-40 -z-10 h-[34rem] w-[52rem] max-w-none opacity-70 sm:right-0"
        viewBox="0 0 800 520"
        fill="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="ph-arc" x1="0" x2="1">
            <stop offset="0" stopColor="#1e56c8" stopOpacity="0" />
            <stop offset=".55" stopColor="#f7a600" />
            <stop offset="1" stopColor="#ffd23f" stopOpacity=".2" />
          </linearGradient>
          <radialGradient id="ph-sun">
            <stop offset="0" stopColor="#ffd23f" />
            <stop offset=".35" stopColor="#f7a600" stopOpacity=".5" />
            <stop offset="1" stopColor="#f7a600" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M40 500 C 200 120, 600 120, 760 500" stroke="url(#ph-arc)" strokeWidth="1.5" />
        <path d="M110 500 C 250 200, 550 200, 690 500" stroke="#ffffff" strokeOpacity=".12" strokeDasharray="2 10" />
        <path d="M180 500 C 300 280, 500 280, 620 500" stroke="#ffffff" strokeOpacity=".08" />
        <circle cx="560" cy="226" r="90" fill="url(#ph-sun)" opacity=".55" />
        <circle cx="560" cy="226" r="9" fill="#ffd23f" />
      </svg>
      <div className="cells absolute inset-0 -z-20 opacity-[0.07]" aria-hidden />
      <div className="container-x">
        {crumbs.length ? (
          <nav aria-label="Migas de pan" className="mb-5 text-sm text-white/65">
            <ol className="flex flex-wrap items-center gap-1">
              <li>
                <Link href="/" className="hover:text-white">
                  Inicio
                </Link>
              </li>
              {crumbs.map((c) => (
                <li key={c.label} className="flex items-center gap-1">
                  <ChevronRight className="size-3.5" aria-hidden />
                  {c.href ? (
                    <Link href={c.href} className="hover:text-white">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-white">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <h1 className="max-w-3xl font-display text-[clamp(2.25rem,6vw,4.25rem)] leading-[0.95] font-bold text-balance">{title}</h1>
        {lead ? <p className="mt-4 max-w-2xl text-lg text-pretty text-white/75">{lead}</p> : null}
        {children}
      </div>
    </section>
  );
}
