import Link from "next/link";

/** Ilustración y textos para páginas de error: el sol se ha escondido tras el tejado. */
export function LostSun({ code, title, text, children }: { code: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate flex min-h-[78svh] items-center overflow-hidden bg-noche py-16 text-white">
      <div className="cells absolute inset-0 -z-10 opacity-[0.06]" aria-hidden />
      <div className="container-x grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="font-display text-[clamp(4rem,14vw,9rem)] leading-none font-bold text-sol tabular-nums">{code}</p>
          <h1 className="mt-4 font-display text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-bold text-balance">{title}</h1>
          <p className="mt-4 max-w-md text-lg text-white/75">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {children ?? (
              <>
                <Link href="/" className="btn btn-sol">
                  Volver al inicio
                </Link>
                <Link href="/tienda" className="btn btn-ghost-light">
                  Ir a la tienda
                </Link>
              </>
            )}
          </div>
        </div>
        <svg viewBox="0 0 420 300" className="mx-auto w-full max-w-md" fill="none" aria-hidden>
          <defs>
            <radialGradient id="ls-glow">
              <stop offset="0" stopColor="#ffd23f" stopOpacity=".9" />
              <stop offset="1" stopColor="#f7a600" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="250" cy="150" r="110" fill="url(#ls-glow)" opacity=".35" />
          <circle cx="250" cy="150" r="46" fill="#f7a600" />
          <path d="M40 270 L210 120 L380 270 Z" fill="#0b1e46" stroke="#ffffff" strokeOpacity=".25" />
          <g stroke="#1e56c8" strokeWidth="1.5">
            <path d="M120 218 L210 140 L300 218" />
            <path d="M150 245 L210 192 L270 245" opacity=".6" />
          </g>
          <path d="M20 270 H400" stroke="#ffffff" strokeOpacity=".25" />
          <path d="M60 60 q20 -20 40 0" stroke="#ffffff" strokeOpacity=".3" strokeDasharray="2 6" />
        </svg>
      </div>
    </section>
  );
}
