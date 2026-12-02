"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatEUR } from "@/lib/money";

export type InstallPrices = { teja: Record<number, { cents: number; slug: string }>; chapa: Record<number, { cents: number; slug: string }> };

/** Tarifa de instalación real según número de paneles y tipo de cubierta. */
export function InstallCalculator({ prices, legalizationCents, startupCents }: { prices: InstallPrices; legalizationCents: number | null; startupCents: number | null }) {
  const [roof, setRoof] = useState<"teja" | "chapa">("teja");
  const options = Object.keys(prices[roof]).map(Number).sort((a, b) => a - b);
  const [panels, setPanels] = useState(8);
  const value = options.includes(panels) ? panels : options.reduce((a, b) => (Math.abs(b - panels) < Math.abs(a - panels) ? b : a), options[0]);
  const entry = prices[roof][value];
  const sliderId = useId();
  const kwp = ((value * 590) / 1000).toLocaleString("es-ES", { maximumFractionDigits: 1 });

  return (
    <div className="grid gap-8 rounded-[2rem] bg-white p-6 ring-1 ring-linea sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <div>
        <fieldset>
          <legend className="label">Tipo de tejado</legend>
          <div className="mt-1 inline-flex rounded-full bg-dia p-1">
            {(["teja", "chapa"] as const).map((r) => (
              <label
                key={r}
                className={`relative cursor-pointer rounded-full px-5 py-2.5 text-[0.9375rem] font-semibold transition-colors ${roof === r ? "text-white" : "text-tinta-2"}`}
              >
                <input type="radio" name="roof" value={r} checked={roof === r} onChange={() => setRoof(r)} className="sr-only" />
                {roof === r ? <motion.span layoutId="roof-pill" className="absolute inset-0 rounded-full bg-marino" /> : null}
                <span className="relative">{r === "teja" ? "Teja" : "Chapa metálica"}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-8">
          <label htmlFor={sliderId} className="label">
            Número de paneles: <span className="font-display text-2xl text-panel">{value}</span>
          </label>
          <input
            id={sliderId}
            type="range"
            min={options[0]}
            max={options[options.length - 1]}
            step={1}
            value={value}
            onChange={(e) => setPanels(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--color-sol)]"
            aria-valuetext={`${value} paneles`}
          />
          <div className="mt-1 flex justify-between text-sm text-tinta-2" aria-hidden>
            <span>{options[0]}</span>
            <span>{options[options.length - 1]}</span>
          </div>
          {/* Paneles dibujados */}
          <div className="mt-6 grid grid-cols-6 gap-1.5" aria-hidden>
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.span
                key={i}
                className="cells aspect-[3/4] rounded-md bg-panel"
                animate={{ opacity: i < value ? 1 : 0.12, scale: i < value ? 1 : 0.92 }}
                transition={{ duration: 0.3, delay: i < value ? i * 0.02 : 0 }}
              />
            ))}
          </div>
          <p className="mt-3 text-sm text-tinta-2">Con paneles de 590 W son unos {kwp} kWp de potencia.</p>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-[1.5rem] bg-noche p-6 text-white sm:p-8">
        <div>
          <p className="text-white/70">Mano de obra de instalación</p>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={`${roof}-${value}`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 font-display text-5xl font-bold text-sol-claro tabular-nums sm:text-6xl"
              aria-live="polite"
            >
              {entry ? formatEUR(entry.cents) : "Consultar"}
            </motion.p>
          </AnimatePresence>
          <p className="mt-2 text-sm text-white/60">IVA incluido · tarifa publicada de El Tejado Solar</p>
          <ul className="mt-6 space-y-2 text-[0.9375rem] text-white/80">
            {legalizationCents ? <li className="flex justify-between gap-4"><span>Legalización</span><span className="tabular-nums">{formatEUR(legalizationCents)}</span></li> : null}
            {startupCents ? <li className="flex justify-between gap-4"><span>Puesta en marcha y monitorización</span><span className="tabular-nums">{formatEUR(startupCents)}</span></li> : null}
          </ul>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {entry ? (
            <Link href={`/producto/${entry.slug}`} className="btn btn-sol flex-1">
              Ver esta instalación
            </Link>
          ) : null}
          <Link href="/instalacion" className="btn btn-ghost-light flex-1">
            Todas las tarifas
          </Link>
        </div>
      </div>
    </div>
  );
}
