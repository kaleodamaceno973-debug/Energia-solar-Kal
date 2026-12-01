import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const INTRO_STORAGE_KEY = 'solesluz-intro-seen-v1';
const LETTERS = ['S', 'O', 'L', 'E', 'S', 'L', 'U', 'Z'];

const INTRO_RAYS = [
  { x1: 60, y1: 12, x2: 60, y2: 24 },
  { x1: 74, y1: 15, x2: 70, y2: 26 },
  { x1: 86, y1: 22, x2: 79, y2: 32 },
  { x1: 95, y1: 33, x2: 86, y2: 39 },
  { x1: 87, y1: 75, x2: 97, y2: 81 },
  { x1: 79, y1: 86, x2: 88, y2: 96 },
  { x1: 69, y1: 94, x2: 75, y2: 105 },
  { x1: 59, y1: 98, x2: 59, y2: 109 },
  { x1: 47, y1: 96, x2: 43, y2: 106 },
  { x1: 35, y1: 89, x2: 28, y2: 99 },
  { x1: 25, y1: 79, x2: 16, y2: 87 },
  { x1: 19, y1: 67, x2: 9, y2: 71 },
  { x1: 17, y1: 54, x2: 6, y2: 54 },
  { x1: 21, y1: 40, x2: 11, y2: 34 },
  { x1: 29, y1: 28, x2: 21, y2: 18 },
  { x1: 41, y1: 18, x2: 36, y2: 9 },
  { x1: 51, y1: 13, x2: 49, y2: 24 },
];

export function IntroReveal() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return false;
    try {
      return !window.sessionStorage.getItem(INTRO_STORAGE_KEY);
    } catch {
      return true;
    }
  });

  const overlayRef = useRef<HTMLDivElement>(null);
  const spiralOuterRef = useRef<SVGPathElement>(null);
  const spiralInnerRef = useRef<SVGPathElement>(null);
  const raysGroupRef = useRef<SVGGElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // ignore storage block
    }

    const ctx = gsap.context(() => {
      const outer = spiralOuterRef.current;
      const inner = spiralInnerRef.current;
      if (outer && inner) {
        const lenOuter = outer.getTotalLength();
        const lenInner = inner.getTotalLength();
        gsap.set(outer, { strokeDasharray: lenOuter, strokeDashoffset: lenOuter });
        gsap.set(inner, { strokeDasharray: lenInner, strokeDashoffset: lenInner });
      }

      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      // 1. Espiral se dibuja con stroke-dashoffset
      tl.to(
        [spiralOuterRef.current, spiralInnerRef.current],
        {
          strokeDashoffset: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
        },
        0.05
      );

      // 2. Rayos aparecen uno a uno mientras giran
      tl.fromTo(
        '.intro-ray-line',
        { opacity: 0, scale: 0.35 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          stagger: 0.025,
          ease: 'back.out(1.6)',
        },
        0.22
      );
      tl.to(
        raysGroupRef.current,
        { rotate: 24, duration: 1.5, ease: 'power1.inOut' },
        0.2
      );

      // 3. SOLESLUZ entra letra a letra + subtítulo
      tl.fromTo(
        '.intro-letter',
        { yPercent: 95, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.045,
          ease: 'expo.out',
        },
        0.55
      );
      tl.fromTo(
        '.intro-subtext',
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' },
        0.95
      );

      // 4. Sol hace zoom hasta un destello naranja (#F9A210 -> #FF6900) que revela la web
      tl.to(
        '.intro-sun-svg',
        { scale: 2.2, opacity: 0, duration: 0.48, ease: 'power3.in' },
        1.38
      );
      tl.to(
        flareRef.current,
        { scale: 28, opacity: 1, duration: 0.45, ease: 'power3.in' },
        1.42
      );
      tl.to(
        overlayRef.current,
        { opacity: 0, duration: 0.32, ease: 'power2.out' },
        1.8
      );
    }, overlayRef);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[150] bg-[#FFF8EC] flex flex-col items-center justify-center overflow-hidden pointer-events-none"
    >
      <div
        ref={flareRef}
        className="absolute w-16 h-16 rounded-full opacity-0 solesluz-gradient will-change-transform"
      />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <svg
          viewBox="0 0 120 120"
          className="intro-sun-svg w-24 h-24 sm:w-28 sm:h-28 will-change-transform"
        >
          <g
            ref={raysGroupRef}
            style={{ transformOrigin: '60px 60px' }}
          >
            {INTRO_RAYS.map((r, idx) => (
              <line
                key={idx}
                x1={r.x1}
                y1={r.y1}
                x2={r.x2}
                y2={r.y2}
                stroke="#F9A210"
                strokeWidth="4.8"
                strokeLinecap="round"
                className="intro-ray-line"
                style={{ transformOrigin: '60px 60px' }}
              />
            ))}
          </g>
          <path
            ref={spiralOuterRef}
            d="M 88 38 C 78 26, 53 24, 38 38 C 21 53, 24 83, 47 92 C 69 101, 86 86, 91 74"
            fill="none"
            stroke="#F9A210"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            ref={spiralInnerRef}
            d="M 85 45 C 70 36, 49 41, 43 56 C 38 71, 51 85, 72 85 C 80 85, 86 79, 89 72"
            fill="none"
            stroke="#F9A210"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        </svg>

        <div className="mt-3 overflow-hidden flex items-center font-display font-extrabold text-3xl sm:text-5xl tracking-tight">
          {LETTERS.map((ch, idx) => (
            <span
              key={idx}
              className={`intro-letter inline-block will-change-transform ${
                idx < 5 ? 'text-[#F9A210]' : 'text-[#111111]'
              }`}
            >
              {ch}
            </span>
          ))}
        </div>

        <p className="intro-subtext mt-1 text-xs font-semibold uppercase tracking-[0.34em] text-[#5C5C5C]">
          Soluciones Solares
        </p>
      </div>
    </div>
  );
}
