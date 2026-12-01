import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageCircle, Phone } from 'lucide-react';
import {
  SOLESLUZ_CONTACT,
  buildSolesluzWhatsApp,
  getObraAsset,
} from '../../data/solesluzData';
import { ResponsiveWebP } from '../ResponsiveWebP';
import { solarSound } from '../../lib/sound';

gsap.registerPlugin(ScrollTrigger);

export function BottomCtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const bg = bgRef.current;
    if (!el || !bg) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bg,
        { yPercent: -10, scale: 1.08 },
        {
          yPercent: 10,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const waUrl = buildSolesluzWhatsApp(
    'Hola Solesluz, quiero dar el paso hacia el ahorro energético y solicitar mi estudio gratuito.'
  );

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-24 sm:py-32 bg-[#0D0D0D] text-white overflow-hidden"
    >
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <ResponsiveWebP
          asset={getObraAsset(27)}
          alt="Nave industrial al atardecer con placas solares instaladas por Solesluz"
          sizes="100vw"
          className="w-full h-full object-cover opacity-55"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-[#0D0D0D]/72 to-[#0D0D0D]/78"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="reveal-fade text-xs font-bold uppercase tracking-[0.22em] text-[#FCB900]">
          Albacete y toda España
        </p>

        <div className="mt-3 overflow-hidden">
          <h2 className="reveal-title-line font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl uppercase text-white leading-tight">
            Da el paso hacia el ahorro energético
          </h2>
        </div>

        <p className="reveal-fade mt-5 max-w-2xl mx-auto text-base sm:text-lg text-stone-200 leading-relaxed">
          En Solesluz convertimos tu factura de luz en ahorro real. Con más de 200 instalaciones realizadas en toda España y un trato cercano de principio a fin.
        </p>

        <div className="reveal-fade mt-8 flex flex-wrap justify-center gap-4">
          <a
            href={`tel:${SOLESLUZ_CONTACT.phoneTel}`}
            onClick={() => solarSound.playTap()}
            className="btn-sun-sheen inline-flex items-center gap-2.5 rounded-2xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-sm sm:text-base px-7 py-4 transition-colors shadow-xl shadow-[#F9A210]/25"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span>Llamar al {SOLESLUZ_CONTACT.phoneDisplay}</span>
          </a>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => solarSound.playTap()}
            className="inline-flex items-center gap-2.5 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm sm:text-base px-7 py-4 transition-colors shadow-xl"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
