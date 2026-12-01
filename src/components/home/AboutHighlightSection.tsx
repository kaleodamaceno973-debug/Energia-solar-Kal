import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, Handshake, Sparkles } from 'lucide-react';
import { getObraAsset } from '../../data/solesluzData';
import { ResponsiveWebP } from '../ResponsiveWebP';

gsap.registerPlugin(ScrollTrigger);

const ABOUT_PARAGRAPH =
  'En Solesluz llevamos más de 20 años ayudando a pymes de todos los sectores a ser más eficientes energéticamente. Nuestro objetivo es claro: reducir su gasto energético al mínimo y convertir la energía en una aliada para la rentabilidad del negocio. No existen soluciones estándar: diseñamos planes de trabajo totalmente personalizados, estudiando el consumo de cada cliente. Nuestro trabajo es constante y continuado: monitorizamos resultados y nos adelantamos a las fluctuaciones de precios.';

const HIGHLIGHT_TOKENS = new Set([
  'Solesluz',
  '20',
  'años',
  'eficientes',
  'energéticamente.',
  'mínimo',
  'rentabilidad',
  'personalizados,',
  'monitorizamos',
  'adelantamos',
]);

export function AboutHighlightSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const words = ABOUT_PARAGRAPH.split(' ');

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      wordRefs.current.forEach((w, idx) => {
        if (!w) return;
        const isKey = HIGHLIGHT_TOKENS.has(words[idx]);
        w.style.color = isKey ? '#FF6900' : '#111111';
        w.style.opacity = '1';
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordRefs.current.filter(Boolean),
        { opacity: 0.22 },
        {
          opacity: 1,
          color: (index: number) =>
            HIGHLIGHT_TOKENS.has(words[index]) ? '#FF6900' : '#111111',
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-highlight-block',
            start: 'top 78%',
            end: 'bottom 45%',
            scrub: 0.8,
          },
        }
      );

      // Collage parallax a distinta velocidad
      gsap.fromTo(
        '.about-collage-1',
        { yPercent: 8 },
        {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );
      gsap.fromTo(
        '.about-collage-2',
        { yPercent: 18 },
        {
          yPercent: -16,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );
      gsap.fromTo(
        '.about-collage-3',
        { yPercent: -6 },
        {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [words]);

  return (
    <section
      id="quienes-somos"
      ref={sectionRef}
      className="relative z-20 py-20 sm:py-28 bg-white border-t border-stone-200 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Texto con palabras clave que se iluminan en naranja al hacer scroll */}
        <div className="lg:col-span-7 space-y-6">
          <p className="reveal-fade text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
            Quiénes somos · Albacete y toda España
          </p>

          <div className="overflow-hidden">
            <h2 className="reveal-title-line font-display font-extrabold text-3xl sm:text-5xl uppercase text-[#111111]">
              “La eficiencia no es una meta, sino un camino.”
            </h2>
          </div>

          <p className="about-highlight-block text-lg sm:text-[1.35rem] leading-[1.65] font-medium text-[#111111]">
            {words.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                ref={(el) => {
                  wordRefs.current[idx] = el;
                }}
                className={`inline-block mr-[0.26em] transition-colors ${
                  HIGHLIGHT_TOKENS.has(word) ? 'font-bold' : ''
                }`}
              >
                {word}
              </span>
            ))}
          </p>

          {/* 3 valores con icono */}
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="reveal-stagger-card rounded-2xl bg-[#FFF8EC] border border-amber-200/70 p-4 space-y-2">
              <Handshake className="w-5 h-5 text-[#FF6900]" aria-hidden="true" />
              <p className="font-display font-extrabold text-sm text-[#111111]">
                Trato cercano y personalizado para pymes
              </p>
            </div>

            <div className="reveal-stagger-card rounded-2xl bg-[#FFF8EC] border border-amber-200/70 p-4 space-y-2">
              <Sparkles className="w-5 h-5 text-[#FF6900]" aria-hidden="true" />
              <p className="font-display font-extrabold text-sm text-[#111111]">
                Soluciones energéticas eficientes
              </p>
            </div>

            <div className="reveal-stagger-card rounded-2xl bg-[#FFF8EC] border border-amber-200/70 p-4 space-y-2">
              <Award className="w-5 h-5 text-[#FF6900]" aria-hidden="true" />
              <p className="font-display font-extrabold text-sm text-[#111111]">
                +20 años de experiencia
              </p>
            </div>
          </div>
        </div>

        {/* Collage de 3 fotos reales con parallax */}
        <div className="lg:col-span-5 grid grid-cols-12 gap-4 items-center">
          <div className="about-collage-1 col-span-7 rounded-3xl overflow-hidden shadow-xl aspect-[4/3] will-change-transform">
            <ResponsiveWebP
              asset={getObraAsset(24)}
              alt="Complejo empresarial con placas solares instaladas por Solesluz"
              sizes="(max-width: 1024px) 60vw, 25vw"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="about-collage-2 col-span-5 rounded-3xl overflow-hidden shadow-xl aspect-[3/4] will-change-transform">
            <ResponsiveWebP
              asset={getObraAsset(35)}
              alt="Inversor híbrido y acumuladores instalados por Solesluz"
              sizes="(max-width: 1024px) 40vw, 18vw"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="about-collage-3 col-span-10 col-start-2 rounded-3xl overflow-hidden shadow-xl aspect-[16/9] will-change-transform">
            <ResponsiveWebP
              asset={getObraAsset(2)}
              alt="Vivienda unifamiliar equipada con paneles solares sobre teja"
              sizes="(max-width: 1024px) 80vw, 35vw"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
