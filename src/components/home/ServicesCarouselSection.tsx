import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  BatteryCharging,
  FileBarChart2,
  Gauge,
  PlugZap,
  Sun,
  Wind,
  Wrench,
} from 'lucide-react';
import { SOLESLUZ_SERVICES, type SolesluzService } from '../../data/solesluzData';
import { ResponsiveWebP } from '../ResponsiveWebP';
import { solarSound } from '../../lib/sound';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface ServicesCarouselSectionProps {
  onSelectService: (service: SolesluzService) => void;
}

const ICONS: Record<SolesluzService['iconKey'], typeof Sun> = {
  'file-bar-chart': FileBarChart2,
  sun: Sun,
  'battery-charging': BatteryCharging,
  wind: Wind,
  'plug-zap': PlugZap,
  gauge: Gauge,
  wrench: Wrench,
};

export function ServicesCarouselSection({
  onSelectService,
}: ServicesCarouselSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const lastIdxRef = useRef(0);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const trackEl = trackRef.current;
    if (!sectionEl || !trackEl) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const getDist = () => {
        const total = trackEl.scrollWidth;
        const vw = sectionEl.clientWidth || window.innerWidth;
        return Math.max(0, total - vw + 64);
      };

      gsap.to(trackEl, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top top',
          end: '+=2400',
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, p)})`;
            }
            const nextIdx = Math.min(
              SOLESLUZ_SERVICES.length - 1,
              Math.max(0, Math.round(p * (SOLESLUZ_SERVICES.length - 1)))
            );
            if (nextIdx !== lastIdxRef.current) {
              lastIdxRef.current = nextIdx;
              setActiveIdx(nextIdx);
              solarSound.playPhaseTick();
            }
          },
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="servicios"
      ref={sectionRef}
      className="relative z-20 w-full lg:h-[100svh] bg-[#FFF8EC] border-t border-amber-200/70 py-16 lg:py-0 lg:pt-24 lg:pb-8 flex flex-col justify-between overflow-hidden"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
              Servicios integrales Solesluz
            </p>
            <div className="mt-1.5 overflow-hidden">
              <h2 className="reveal-title-line font-display font-extrabold text-3xl sm:text-4xl uppercase text-[#111111]">
                7 áreas para reducir tu factura al mínimo
              </h2>
            </div>
          </div>
          <p className="text-xs font-semibold text-[#5C5C5C] lg:hidden">
            Desliza horizontalmente para ver los 7 servicios →
          </p>
        </div>
      </div>

      {/* Desktop: pista animada horizontalmente por pin + scrub; Móvil: swipe táctil horizontal */}
      <div className="flex-1 min-h-0 flex items-center mt-8 lg:mt-0 overflow-x-auto lg:overflow-hidden snap-x snap-mandatory lg:snap-none pb-4 lg:pb-0">
        <div
          ref={trackRef}
          className="flex flex-row gap-5 sm:gap-6 px-4 sm:px-6 lg:px-8 w-max will-change-transform items-stretch"
        >
          {SOLESLUZ_SERVICES.map((svc, idx) => {
            const Icon = ICONS[svc.iconKey];
            const isActive = idx === activeIdx;
            return (
              <article
                key={svc.id}
                className={`snap-center w-[84vw] sm:w-[390px] lg:w-[410px] shrink-0 rounded-3xl overflow-hidden bg-white border border-stone-200 shadow-lg flex flex-col transition-transform duration-300 ${
                  isActive ? 'lg:scale-100' : 'lg:scale-[0.96] lg:opacity-90'
                }`}
              >
                <div
                  data-cursor="view"
                  onClick={() => {
                    solarSound.playTap();
                    onSelectService(svc);
                  }}
                  className="relative h-44 sm:h-48 overflow-hidden bg-stone-100 cursor-pointer group"
                >
                  <ResponsiveWebP
                    asset={svc.asset}
                    alt={svc.alt}
                    sizes="(max-width: 768px) 84vw, 410px"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-106"
                  />
                  <div className="absolute top-3 left-3 w-10 h-10 rounded-xl bg-[#111111]/85 backdrop-blur-sm text-[#F9A210] flex items-center justify-center shadow">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF6900]">
                      0{idx + 1} · Solesluz
                    </p>
                    <h3 className="mt-1 font-display font-extrabold text-xl text-[#111111]">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#5C5C5C] leading-relaxed">
                      {svc.summary}
                    </p>
                    {svc.note && (
                      <p className="mt-2 text-[11px] text-[#5C5C5C]/80 italic">
                        {svc.note}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      solarSound.playTap();
                      onSelectService(svc);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#F9A210] text-white hover:text-[#111111] font-bold text-xs px-4 py-3 transition-colors cursor-pointer"
                  >
                    <span>Quiero información</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Barra inferior de progreso en escritorio */}
      <div className="hidden lg:block max-w-7xl w-full mx-auto px-8 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex-1 h-1.5 rounded-full bg-amber-200/70 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left solesluz-bar-gradient will-change-transform"
              style={{ transform: 'scaleX(0.05)' }}
            />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#111111] tabular-nums">
            0{activeIdx + 1} / 0{SOLESLUZ_SERVICES.length}
          </span>
        </div>
      </div>
    </section>
  );
}
