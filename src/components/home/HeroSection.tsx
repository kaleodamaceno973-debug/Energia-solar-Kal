import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Award, Building2, Calculator, TrendingDown } from 'lucide-react';
import { HERO_SLIDES } from '../../data/solesluzData';
import { ResponsiveWebP } from '../ResponsiveWebP';
import { solarSound } from '../../lib/sound';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface HeroSectionProps {
  onNavigateRoute: (to: string) => void;
}

const HEADLINE_LINES = ['SOLUCIONES ENERGÉTICAS', 'ADAPTADAS A TI.'];

const DUST_PARTICLES = [
  { left: '12%', top: '28%', size: 4, delay: '0s' },
  { left: '26%', top: '66%', size: 3, delay: '1.1s' },
  { left: '44%', top: '20%', size: 5, delay: '0.6s' },
  { left: '66%', top: '72%', size: 4, delay: '1.8s' },
  { left: '78%', top: '34%', size: 3, delay: '0.4s' },
  { left: '89%', top: '55%', size: 4, delay: '1.5s' },
];

export function HeroSection({ onNavigateRoute }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [inView, setInView] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const textColRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  // Pausar el carrusel cuando sale de pantalla para cuidar el rendimiento
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [inView]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Entrada mascarada por líneas
      gsap.fromTo(
        '.hero-headline-line',
        { yPercent: 110, rotate: 2.5, opacity: 0 },
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: 'expo.out',
          delay: 0.15,
        }
      );

      // Zoom ligero y oscurecimiento al bajar + parallax de titular
      gsap.to(bgRef.current, {
        scale: 1.12,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(overlayRef.current, {
        opacity: 0.9,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(textColRef.current, {
        yPercent: -24,
        opacity: 0,
        filter: 'blur(5px)',
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '75% top',
          scrub: true,
        },
      });

      gsap.to(scrollHintRef.current, {
        opacity: 0,
        y: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '15% top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="inicio"
      ref={sectionRef}
      className="relative z-10 min-h-[100svh] w-full overflow-hidden bg-[#0D0D0D] text-white flex flex-col justify-between pt-28 pb-8 sm:pt-32 sm:pb-12"
    >
      {/* Fondo carrusel de 4 fotos reales con Ken Burns y zoom on scroll */}
      <div
        ref={bgRef}
        className="absolute inset-0 will-change-transform origin-center"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const active = idx === activeSlide;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                active ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              <ResponsiveWebP
                asset={slide.asset}
                alt={slide.alt}
                priority={idx === 0}
                sizes="100vw"
                className={`w-full h-full object-cover ${
                  active ? 'animate-ken-burns-slide' : ''
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Overlay degradado oscuro para contraste AA */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#0D0D0D]/92 via-[#0D0D0D]/55 to-[#0D0D0D]/68"
      />

      {/* Rayos de sol girando lentamente detrás del titular + partículas doradas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        <svg
          viewBox="0 0 200 200"
          className="hidden sm:block absolute -left-24 top-1/4 w-[420px] h-[420px] text-[#F9A210]/14 animate-sun-spin-slow"
        >
          {[0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340].map(
            (deg) => (
              <line
                key={deg}
                x1="100"
                y1="8"
                x2="100"
                y2="46"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 100 100)`}
              />
            )
          )}
        </svg>

        {DUST_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`dust-particle absolute rounded-full bg-[#FCB900] ${
              idx >= 2 ? 'hidden sm:block' : ''
            }`}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              boxShadow: '0 0 10px rgba(252,185,0,0.8)',
            }}
          />
        ))}
      </div>

      {/* Barras de progreso tipo stories arriba */}
      <div className="relative z-30 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-4 gap-2 max-w-md">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                solarSound.playTap();
                setActiveSlide(idx);
              }}
              aria-label={`Ver escena ${idx + 1}: ${s.label}`}
              className="group py-2 cursor-pointer text-left"
            >
              <span className="block h-1 rounded-full bg-white/25 overflow-hidden">
                <span
                  className={`block h-full rounded-full transition-all duration-500 ${
                    idx < activeSlide
                      ? 'w-full bg-[#F9A210]'
                      : idx === activeSlide
                        ? 'w-full solesluz-bar-gradient'
                        : 'w-0 bg-white/40 group-hover:w-1/2'
                  }`}
                />
              </span>
            </button>
          ))}
        </div>
        <p className="text-[11px] font-medium text-white/75 tracking-wide">
          {HERO_SLIDES[activeSlide].label}
        </p>
      </div>

      {/* Contenido central del Hero */}
      <div
        ref={textColRef}
        className="relative z-30 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-8 will-change-transform"
      >
        <div className="max-w-4xl">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#FCB900]">
            Asesoría energética e instalación de placas solares · Albacete y toda España
          </p>

          <h1 className="mt-4 font-display font-extrabold text-[2.2rem] sm:text-6xl lg:text-[4.25rem] leading-[1.03] tracking-tight text-white">
            {HEADLINE_LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <span
                  className={`hero-headline-line block ${
                    i === 1 ? 'text-[#F9A210]' : 'text-white'
                  }`}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p className="mt-5 max-w-2xl text-base sm:text-lg text-stone-200 leading-relaxed">
            Placas solares, acumuladores, puntos de carga para vehículos, aerotermia y eficiencia energética para empresas y particulares.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => {
                solarSound.playTap();
                onNavigateRoute('/contacto');
              }}
              className="btn-sun-sheen inline-flex items-center gap-2 rounded-2xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-sm sm:text-base px-6 py-4 transition-colors cursor-pointer shadow-xl shadow-[#F9A210]/25"
            >
              <span>Pide tu presupuesto</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                solarSound.playTap();
                onNavigateRoute('/simulador');
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/30 text-white font-bold text-sm sm:text-base px-6 py-4 transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-[#FCB900]" aria-hidden="true" />
              <span>Calcula tu ahorro</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contadores clave + indicador Desliza */}
      <div className="relative z-30 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 w-full max-w-3xl">
          <div className="rounded-2xl bg-black/50 backdrop-blur-md border border-white/15 px-4 py-3.5 flex items-center gap-3">
            <Award className="w-6 h-6 text-[#F9A210] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display font-extrabold text-xl sm:text-2xl text-[#FCB900] tabular-nums">
                +<span data-counter-target="20">20</span> años
              </p>
              <p className="text-xs text-stone-300">de experiencia</p>
            </div>
          </div>

          <div className="rounded-2xl bg-black/50 backdrop-blur-md border border-white/15 px-4 py-3.5 flex items-center gap-3">
            <Building2 className="w-6 h-6 text-[#F9A210] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display font-extrabold text-xl sm:text-2xl text-[#FCB900] tabular-nums">
                +<span data-counter-target="200">200</span>
              </p>
              <p className="text-xs text-stone-300">instalaciones en España</p>
            </div>
          </div>

          <div className="rounded-2xl bg-black/50 backdrop-blur-md border border-white/15 px-4 py-3.5 flex items-center gap-3">
            <TrendingDown className="w-6 h-6 text-[#F9A210] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display font-extrabold text-xl sm:text-2xl text-[#FCB900] tabular-nums">
                40–70 %
              </p>
              <p className="text-xs text-stone-300">de ahorro en factura</p>
            </div>
          </div>
        </div>

        <div
          ref={scrollHintRef}
          aria-hidden="true"
          className="hidden sm:flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/75 shrink-0"
        >
          <span className="w-5 h-8 rounded-full border border-white/40 flex justify-center pt-1.5">
            <span className="w-1 h-1.5 rounded-full bg-[#F9A210] animate-bounce" />
          </span>
          <span>Desliza</span>
        </div>
      </div>
    </section>
  );
}
