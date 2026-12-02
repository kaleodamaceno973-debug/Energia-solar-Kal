export function AuthShell({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100svh-4.5rem)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="font-display text-[clamp(2rem,5vw,2.75rem)] leading-none font-bold">{title}</h1>
          {lead ? <p className="mt-3 text-tinta-2">{lead}</p> : null}
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-noche lg:block" aria-hidden>
        <div className="cells absolute inset-0 opacity-[0.08]" />
        <svg viewBox="0 0 600 700" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" fill="none">
          <defs>
            <radialGradient id="au-sun">
              <stop offset="0" stopColor="#ffd23f" />
              <stop offset=".4" stopColor="#f7a600" stopOpacity=".45" />
              <stop offset="1" stopColor="#f7a600" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="380" cy="250" r="190" fill="url(#au-sun)" opacity=".5" />
          <circle cx="380" cy="250" r="34" fill="#ffd23f" />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M-40 ${560 + i * 26} Q 300 ${430 + i * 22} 640 ${560 + i * 26}`} stroke="#1e56c8" strokeOpacity={Math.round((0.55 - i * 0.06) * 100) / 100} />
          ))}
          <path d="M60 640 L300 470 L540 640" stroke="#ffffff" strokeOpacity=".3" />
          <path d="M140 640 L300 528 L460 640" stroke="#f7a600" strokeOpacity=".6" strokeDasharray="3 8" />
        </svg>
        <p className="absolute bottom-10 left-10 max-w-xs font-display text-2xl leading-snug font-bold text-white">
          Sigue tus pedidos en tiempo real, desde el almacén hasta tu tejado.
        </p>
      </div>
    </div>
  );
}
