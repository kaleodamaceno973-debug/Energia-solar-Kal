import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Activity, ClipboardCheck, FileSearch, Wrench } from 'lucide-react';
import { PROCESS_STEPS } from '../../data/solesluzData';

gsap.registerPlugin(ScrollTrigger);

const STEP_ICONS = [FileSearch, ClipboardCheck, Wrench, Activity];

export function ProcessStepsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const linePathRef = useRef<SVGLineElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const lineEl = linePathRef.current;
    if (!el || !lineEl) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineEl,
        { strokeDasharray: 1000, strokeDashoffset: 1000 },
        {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.process-grid',
            start: 'top 78%',
            end: 'bottom 60%',
            scrub: 0.7,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="proceso"
      ref={sectionRef}
      className="relative z-20 py-20 sm:py-24 bg-[#FFF8EC] border-t border-amber-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="reveal-fade text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
            Método en 4 pasos
          </p>
          <div className="mt-2 overflow-hidden">
            <h2 className="reveal-title-line font-display font-extrabold text-3xl sm:text-5xl uppercase text-[#111111]">
              Del estudio inicial al ahorro continuo
            </h2>
          </div>
        </div>

        <div className="process-grid relative mt-14">
          {/* Línea continua dibujada por scroll en escritorio */}
          <svg
            viewBox="0 0 1000 8"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="hidden lg:block w-full h-2 mb-6"
          >
            <line x1="20" y1="4" x2="980" y2="4" stroke="#E7DCC7" strokeWidth="4" strokeLinecap="round" />
            <line
              ref={linePathRef}
              x1="20"
              y1="4"
              x2="980"
              y2="4"
              stroke="#F9A210"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((st, idx) => {
              const Icon = STEP_ICONS[idx % STEP_ICONS.length];
              return (
                <div
                  key={st.num}
                  className="reveal-stagger-card rounded-3xl bg-white border border-stone-200 p-6 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl solesluz-gradient text-[#111111] flex items-center justify-center shadow-md">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span className="font-display font-extrabold text-3xl text-[#F9A210]/45 tabular-nums">
                      {st.num}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display font-extrabold text-lg text-[#111111]">
                      {st.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#5C5C5C] leading-relaxed">
                      {st.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
