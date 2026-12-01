import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Calculator, Leaf, MessageCircle, Sun } from 'lucide-react';
import {
  PROVINCES,
  buildSolesluzWhatsApp,
} from '../data/solesluzData';
import { solarSound } from '../lib/sound';

interface SimuladorPageProps {
  onNavigateRoute: (to: string) => void;
  onPrefillContact: (text: string) => void;
}

type ClientType = 'vivienda' | 'empresa';
type RoofType = 'teja' | 'plana' | 'chapa';

function RollingMetric({
  value,
  decimals = 0,
  suffix = '',
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(value);
  const currRef = useRef(value);

  useEffect(() => {
    const start = currRef.current;
    const diff = value - start;
    if (Math.abs(diff) < 0.01) {
      setDisplay(value);
      currRef.current = value;
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      currRef.current = value;
      return;
    }

    const t0 = performance.now();
    const dur = 360;
    let raf = 0;

    const frame = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      const next = start + diff * eased;
      currRef.current = next;
      setDisplay(next);
      if (k < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        currRef.current = value;
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const str =
    decimals > 0
      ? display.toFixed(decimals).replace('.', ',')
      : Math.round(display).toLocaleString('es-ES');

  return (
    <span className="tabular-nums">
      {str}
      {suffix}
    </span>
  );
}

export function SimuladorPage({
  onNavigateRoute,
  onPrefillContact,
}: SimuladorPageProps) {
  const [clientType, setClientType] = useState<ClientType>('vivienda');
  const [monthlyBill, setMonthlyBill] = useState(160);
  const [province, setProvince] = useState('Albacete');
  const [roofType, setRoofType] = useState<RoofType>('teja');

  const calc = useMemo(() => {
    const radFactor =
      province === 'Murcia' || province === 'Alicante'
        ? 1.08
        : province === 'Albacete' || province === 'Ciudad Real' || province === 'Toledo'
          ? 1.04
          : 0.96;

    const roofFactor = roofType === 'chapa' ? 1.04 : roofType === 'plana' ? 1.02 : 1.0;

    const baseRatio = clientType === 'empresa' ? 0.048 : 0.036;
    const kwp = Math.max(
      2.2,
      +(monthlyBill * baseRatio / (radFactor * roofFactor)).toFixed(1)
    );
    const panels = Math.max(4, Math.ceil((kwp * 1000) / 550));
    const savingsRate = clientType === 'empresa' ? 0.64 : 0.6;
    const annualSavings = Math.round(monthlyBill * 12 * savingsRate * radFactor);
    const capexPerKw = clientType === 'empresa' ? 980 : 1180;
    const payback = +((kwp * capexPerKw) / Math.max(450, annualSavings)).toFixed(1);
    const co2Avoided = Math.round(kwp * 1450 * 0.25);

    const bars = [1, 5, 10, 15, 20, 25].map((yr) => ({
      year: yr,
      cumulative: Math.round(annualSavings * yr * (1 + yr * 0.012)),
    }));

    return { kwp, panels, annualSavings, payback, co2Avoided, bars };
  }, [clientType, monthlyBill, province, roofType]);

  const max25 = calc.bars[calc.bars.length - 1]?.cumulative || 1;

  const summaryText = `Simulación orientativa Solesluz (${
    clientType === 'empresa' ? 'Empresa' : 'Vivienda'
  }, ${province}, cubierta ${roofType}): factura media ${monthlyBill} €/mes · ${calc.kwp} kWp (${calc.panels} paneles) · Ahorro estimado ${calc.annualSavings} €/año · Amortización aprox. ${calc.payback} años.`;

  const waUrl = buildSolesluzWhatsApp(
    `Hola Solesluz, te envío mi simulación orientativa:\n${summaryText}`
  );

  return (
    <div className="bg-[#FFF8EC] pt-[108px] sm:pt-[118px] pb-24">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>Simulador fotovoltaico · Estimación orientativa</span>
          </div>
          <div className="mt-2 overflow-hidden">
            <h1 className="reveal-title-line font-display font-extrabold text-3xl sm:text-5xl uppercase text-[#111111]">
              Calcula tu instalación solar y tu ahorro a 25 años
            </h1>
          </div>
          <p className="mt-3 text-sm sm:text-base text-[#5C5C5C]">
            Ajusta tu tipo de suministro, factura mensual, provincia y cubierta para obtener una estimación orientativa al instante.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controles de entrada */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-lg space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                Tipo de cliente
              </p>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FFF8EC] border border-amber-200/70">
                {(['vivienda', 'empresa'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      solarSound.playTap();
                      setClientType(t);
                      setMonthlyBill(t === 'empresa' ? 680 : 160);
                    }}
                    className={`rounded-xl py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                      clientType === t
                        ? 'bg-[#F9A210] text-[#111111] shadow-sm'
                        : 'text-[#5C5C5C] hover:text-[#111111]'
                    }`}
                  >
                    {t === 'vivienda' ? 'Vivienda' : 'Empresa'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="sim-bill"
                  className="text-xs font-bold uppercase tracking-wider text-[#111111]"
                >
                  Factura mensual media
                </label>
                <span className="font-display font-extrabold text-3xl text-[#FF6900] tabular-nums">
                  {monthlyBill} €
                </span>
              </div>
              <input
                id="sim-bill"
                type="range"
                min={30}
                max={2000}
                step={10}
                value={monthlyBill}
                onChange={(e) => setMonthlyBill(Number(e.target.value))}
                className="mt-4 w-full accent-[#F9A210] cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-xs text-[#5C5C5C] tabular-nums">
                <span>30 €</span>
                <span>2.000 €</span>
              </div>
            </div>

            <div>
              <label
                htmlFor="sim-province"
                className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-2"
              >
                Provincia
              </label>
              <select
                id="sim-province"
                value={province}
                onChange={(e) => {
                  solarSound.playTap();
                  setProvince(e.target.value);
                }}
                className="w-full rounded-xl border border-stone-300 bg-[#FFF8EC] px-4 py-3 text-sm font-semibold text-[#111111] focus:border-[#F9A210] focus:outline-none"
              >
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                Tipo de cubierta
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'teja', label: 'Teja' },
                    { id: 'plana', label: 'Plana' },
                    { id: 'chapa', label: 'Chapa' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      solarSound.playTap();
                      setRoofType(r.id);
                    }}
                    className={`rounded-xl py-2.5 text-sm font-bold border transition-colors cursor-pointer ${
                      roofType === r.id
                        ? 'bg-[#111111] border-[#111111] text-[#FCB900]'
                        : 'bg-[#FFF8EC] border-stone-200 text-[#111111] hover:border-[#F9A210]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Resultados en vivo + gráfico 25 años */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="rounded-3xl bg-white border border-stone-200 p-5 shadow-sm">
                <p className="text-xs font-semibold text-[#5C5C5C]">Potencia recomendada</p>
                <p className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-[#111111]">
                  <RollingMetric value={calc.kwp} decimals={1} suffix=" kWp" />
                </p>
              </div>

              <div className="rounded-3xl bg-white border border-stone-200 p-5 shadow-sm">
                <p className="text-xs font-semibold text-[#5C5C5C]">Nº de paneles</p>
                <p className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-[#111111]">
                  <RollingMetric value={calc.panels} suffix=" uds." />
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1 rounded-3xl bg-[#111111] text-white p-5 shadow-md">
                <p className="text-xs font-semibold text-stone-300">Ahorro anual estimado</p>
                <p className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-[#FCB900]">
                  <RollingMetric value={calc.annualSavings} suffix=" €" />
                </p>
              </div>

              <div className="rounded-3xl bg-white border border-stone-200 p-5 shadow-sm">
                <p className="text-xs font-semibold text-[#5C5C5C]">Amortización estimada</p>
                <p className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-[#111111]">
                  <RollingMetric value={calc.payback} decimals={1} suffix=" años" />
                </p>
              </div>

              <div className="col-span-1 sm:col-span-2 rounded-3xl bg-white border border-stone-200 p-5 shadow-sm flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#5C5C5C]">CO₂ evitado anual</p>
                  <p className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-emerald-700">
                    <RollingMetric value={calc.co2Avoided} suffix=" kg" />
                  </p>
                </div>
                <Leaf className="w-8 h-8 text-emerald-600 shrink-0" aria-hidden="true" />
              </div>
            </div>

            {/* Gráfico de barras animado de ahorro en 25 años */}
            <div className="rounded-3xl bg-[#0D0D0D] text-white p-6 sm:p-8 shadow-xl">
              <div className="flex items-center justify-between gap-3 mb-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F9A210]">
                    Ahorro acumulado en 25 años
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Estimación orientativa proyectada según radiación en {province}
                  </p>
                </div>
                <Sun className="w-6 h-6 text-[#FCB900] animate-sun-spin-slow shrink-0" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-6 gap-2.5 sm:gap-4 items-end h-44 pt-4">
                {calc.bars.map((b) => {
                  const pct = Math.max(12, Math.round((b.cumulative / max25) * 100));
                  return (
                    <div key={b.year} className="h-full flex flex-col justify-end items-center gap-2">
                      <span className="text-[10px] sm:text-xs font-bold text-[#FCB900] tabular-nums">
                        {Math.round(b.cumulative / 1000)}k €
                      </span>
                      <div className="w-full flex-1 flex items-end bg-white/5 rounded-xl overflow-hidden p-1">
                        <div
                          className="w-full rounded-lg solesluz-bar-gradient transition-all duration-500 ease-out"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] sm:text-xs font-semibold text-stone-300 tabular-nums">
                        Año {b.year}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Acciones */}
            <div className="flex flex-col sm:flex-row gap-3.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => solarSound.playSuccess()}
                className="btn-sun-sheen flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm px-6 py-4 transition-colors shadow-lg"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Enviar mi simulación por WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  solarSound.playTap();
                  onPrefillContact(summaryText);
                  onNavigateRoute('/contacto');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-sm px-6 py-4 transition-colors cursor-pointer"
              >
                <span>Solicitar estudio exacto</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs text-[#5C5C5C]">
              * Estimación orientativa basada en tarifas medias y producción estándar. El equipo técnico de Solesluz valida tus curvas reales antes de emitir presupuesto cerrado.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
