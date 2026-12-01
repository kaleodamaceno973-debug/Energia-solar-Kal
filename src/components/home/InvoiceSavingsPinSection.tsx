import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Receipt, Sun, Zap } from 'lucide-react';
import { solarSound } from '../../lib/sound';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function InvoiceSavingsPinSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const energyLineRef = useRef<HTMLSpanElement>(null);
  const powerLineRef = useRef<HTMLSpanElement>(null);
  const strikeRef = useRef<HTMLDivElement>(null);
  const solarBeamRef = useRef<SVGLineElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const phaseLabelRef = useRef<HTMLParagraphElement>(null);
  const firedStampRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const syncBill = (p: number) => {
      const val = prefersReduced ? 72 : Math.round(180 - p * 108);
      const energyVal = prefersReduced ? 28 : Math.round(118 - p * 90);
      const powerVal = prefersReduced ? 44 : Math.round(62 - p * 18);

      if (totalRef.current) totalRef.current.textContent = `${val} €`;
      if (energyLineRef.current) energyLineRef.current.textContent = `${energyVal} €`;
      if (powerLineRef.current) powerLineRef.current.textContent = `${powerVal} €`;

      if (phaseLabelRef.current) {
        phaseLabelRef.current.textContent =
          p < 0.25
            ? 'Factura eléctrica sin optimización'
            : p < 0.8
              ? 'Placas solares absorbiendo picos de consumo...'
              : 'Factura optimizada con autoconsumo Solesluz';
      }

      if (!prefersReduced) {
        if (p >= 0.82 && !firedStampRef.current) {
          firedStampRef.current = true;
          solarSound.playChargeDing();
        } else if (p < 0.72) {
          firedStampRef.current = false;
        }
      }
    };

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        isMobile: '(max-width: 1023px)',
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);

        gsap.set(strikeRef.current, { scaleX: 0, opacity: 0 });
        gsap.set(stampRef.current, { scale: 2.1, opacity: 0, rotate: -18 });
        if (solarBeamRef.current) {
          gsap.set(solarBeamRef.current, { strokeDasharray: 220, strokeDashoffset: 220 });
        }

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          onUpdate: () => syncBill(tl.progress()),
          scrollTrigger: prefersReduced
            ? undefined
            : {
                trigger: el,
                start: 'top top',
                end: isDesktop ? '+=1900' : '+=1400',
                pin: true,
                pinSpacing: true,
                scrub: 1,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
        });

        if (solarBeamRef.current) {
          tl.to(solarBeamRef.current, { strokeDashoffset: 0, duration: 0.45 }, 0.05);
        }
        tl.to(strikeRef.current, { scaleX: 1, opacity: 1, duration: 0.35 }, 0.35);
        tl.to(
          stampRef.current,
          { scale: 1, opacity: 1, rotate: -8, duration: 0.22, ease: 'back.out(1.7)' },
          0.74
        );

        if (prefersReduced) {
          tl.progress(1);
          syncBill(1);
        } else {
          syncBill(0);
        }
      },
      sectionRef
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="factura-ahorro"
      ref={sectionRef}
      className="relative z-20 w-full h-[100svh] bg-[#0D0D0D] text-white overflow-hidden flex flex-col justify-center py-8 pt-20 sm:pt-24"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        {/* Columna izquierda: Título + flujo solar */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F9A210]">
            Tu factura, convertida en ahorro
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-5xl uppercase leading-tight text-white">
            Observa cómo baja tu recibo mes a mes
          </h2>
          <p className="text-xs sm:text-base text-stone-300 leading-relaxed">
            Al combinar estudio de tarifa, ajuste de potencia y placas solares propias, eliminas la mayor parte del consumo en horas caras.
          </p>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center gap-3">
            <Sun className="w-6 h-6 text-[#FCB900] shrink-0 animate-sun-spin-slow" aria-hidden="true" />
            <svg viewBox="0 0 220 14" className="flex-1 h-4" aria-hidden="true">
              <line x1="2" y1="7" x2="216" y2="7" stroke="#2A2A2A" strokeWidth="3" strokeLinecap="round" />
              <line
                ref={solarBeamRef}
                x1="2"
                y1="7"
                x2="216"
                y2="7"
                stroke="#F9A210"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
            <Zap className="w-5 h-5 text-[#F9A210] shrink-0" aria-hidden="true" />
          </div>

          <p className="text-xs font-semibold text-[#FCB900]" ref={phaseLabelRef}>
            Factura eléctrica sin optimización
          </p>
        </div>

        {/* Columna derecha: Factura en papel animada con sello naranja -60 % */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#FFFDF8] text-[#111111] border border-stone-200 p-5 sm:p-8 shadow-2xl">
            {/* Sello naranja -60 % */}
            <div
              ref={stampRef}
              className="pointer-events-none absolute -top-4 right-3 sm:top-5 sm:right-6 rounded-2xl border-4 border-[#FF6900] bg-[#FFF8EC] px-4 py-2 text-center shadow-xl will-change-transform"
            >
              <p className="font-display font-extrabold text-2xl sm:text-4xl text-[#FF6900] leading-none tabular-nums">
                -60 %
              </p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#111111] mt-0.5">
                Ahorro ejemplo
              </p>
            </div>

            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div className="flex items-center gap-2.5">
                <Receipt className="w-5 h-5 text-[#F9A210]" aria-hidden="true" />
                <div>
                  <p className="font-display font-extrabold text-sm uppercase text-[#111111]">
                    Factura eléctrica mensual
                  </p>
                  <p className="text-[11px] text-[#5C5C5C]">Ejemplo ilustrativo orientativo</p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs sm:text-sm">
              <div className="relative flex items-center justify-between py-2 border-b border-stone-100">
                <span className="text-[#5C5C5C]">Consumo energía en horas punta/llano</span>
                <span className="font-bold text-[#111111] tabular-nums" ref={energyLineRef}>
                  118 €
                </span>
                <div
                  ref={strikeRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-14 top-1/2 h-[2px] bg-[#FF6900] origin-left"
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-stone-100">
                <span className="text-[#5C5C5C]">Potencia optimizada + peajes e impuestos</span>
                <span className="font-bold text-[#111111] tabular-nums" ref={powerLineRef}>
                  62 €
                </span>
              </div>

              <div className="flex items-center justify-between py-2 text-emerald-700 font-semibold">
                <span>Producción solar propia y compensación</span>
                <span>Activa</span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-[#111111] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-stone-300">
                  Total mensual estimado
                </p>
                <p className="text-[11px] text-stone-400">Ejemplo ilustrativo · antes 180 €</p>
              </div>
              <span
                ref={totalRef}
                className="font-display font-extrabold text-3xl sm:text-4xl text-[#FCB900] tabular-nums"
              >
                180 €
              </span>
            </div>

            <p className="mt-3 text-[11px] text-[#5C5C5C]">
              * Cifras de ejemplo ilustrativo; el ahorro real varía según perfil de consumo y radiación solar.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
