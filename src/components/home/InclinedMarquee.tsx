import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MARQUEE_ITEMS } from '../../data/solesluzData';

gsap.registerPlugin(ScrollTrigger);

export function InclinedMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const trackEl = trackRef.current;
    if (!wrapEl || !trackEl) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const anim = gsap.to(trackEl, {
        xPercent: -50,
        duration: 28,
        ease: 'none',
        repeat: -1,
      });

      ScrollTrigger.create({
        trigger: wrapEl,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const velocity = self.getVelocity();
          const dir = velocity < 0 ? -1 : 1;
          const speedBoost = Math.min(3.4, 1 + Math.abs(velocity) / 700);
          gsap.to(anim, {
            timeScale: dir * speedBoost,
            duration: 0.25,
            overwrite: 'auto',
          });
        },
        onLeave: () => gsap.to(anim, { timeScale: 1, duration: 0.4 }),
        onLeaveBack: () => gsap.to(anim, { timeScale: 1, duration: 0.4 }),
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <section
      ref={wrapRef}
      aria-label="Especialidades Solesluz"
      className="relative z-20 -mt-5 sm:-mt-6 py-4 overflow-hidden bg-[#FFF8EC]"
    >
      <div className="solesluz-bar-gradient -rotate-[1.4deg] scale-x-[1.03] py-4 shadow-lg border-y border-white/25">
        <div
          ref={trackRef}
          className="flex items-center gap-8 whitespace-nowrap w-max will-change-transform"
        >
          {repeated.map((label, idx) => (
            <div
              key={`${label}-${idx}`}
              className="flex items-center gap-8 text-[#111111] font-display font-extrabold text-sm sm:text-base uppercase tracking-wider"
            >
              <span>{label}</span>
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#111111]/45" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
