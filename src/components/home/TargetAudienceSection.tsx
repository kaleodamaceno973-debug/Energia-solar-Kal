import { useRef, type MouseEvent } from 'react';
import { ArrowRight, Building2, Home } from 'lucide-react';
import { getObraAsset } from '../../data/solesluzData';
import { ResponsiveWebP } from '../ResponsiveWebP';
import { solarSound } from '../../lib/sound';

interface TargetAudienceSectionProps {
  onNavigateRoute: (to: string) => void;
}

function TiltCard({
  eyebrow,
  title,
  desc,
  cta,
  asset,
  alt,
  icon: Icon,
  onClick,
}: {
  eyebrow: string;
  title: string;
  desc: string;
  cta: string;
  asset: ReturnType<typeof getObraAsset>;
  alt: string;
  icon: typeof Building2;
  onClick: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-4px)`;
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={() => {
        solarSound.playTap();
        onClick();
      }}
      data-cursor="view"
      className="reveal-stagger-card group relative rounded-3xl overflow-hidden bg-[#111111] text-white min-h-[400px] sm:min-h-[460px] flex flex-col justify-end shadow-xl cursor-pointer transition-transform duration-300 ease-out will-change-transform"
    >
      <ResponsiveWebP
        asset={asset}
        alt={alt}
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/95 via-[#0D0D0D]/55 to-[#0D0D0D]/20"
      />

      <div className="relative z-10 p-7 sm:p-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#FCB900]">
          <Icon className="w-4 h-4" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>

        <h3 className="font-display font-extrabold text-2xl sm:text-4xl uppercase text-white">
          {title}
        </h3>

        <p className="text-sm sm:text-base text-stone-200 max-w-md leading-relaxed">
          {desc}
        </p>

        <div className="pt-2">
          <span className="inline-flex items-center gap-2 rounded-2xl bg-[#F9A210] group-hover:bg-[#FF6900] text-[#111111] group-hover:text-white font-bold text-sm px-5 py-3 transition-colors">
            <span>{cta}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </div>
  );
}

export function TargetAudienceSection({ onNavigateRoute }: TargetAudienceSectionProps) {
  return (
    <section id="para-quien" className="relative z-20 py-20 sm:py-24 bg-[#FFF8EC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="reveal-fade text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
            A medida según tu consumo
          </p>
          <div className="mt-2 overflow-hidden">
            <h2 className="reveal-title-line font-display font-extrabold text-3xl sm:text-5xl uppercase text-[#111111]">
              ¿Para quién diseñamos?
            </h2>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-7">
          <TiltCard
            eyebrow="Sector industrial y terciario"
            title="Empresas y pymes"
            desc="Reduce costes, aumenta tu eficiencia y mejora tu sostenibilidad."
            cta="Soluciones para empresas"
            asset={getObraAsset(22)}
            alt="Cubierta de nave industrial con placas solares instalada por Solesluz"
            icon={Building2}
            onClick={() => onNavigateRoute('/empresas')}
          />

          <TiltCard
            eyebrow="Autoconsumo residencial"
            title="Hogares"
            desc="Ahorra energía y paga menos en tu factura con soluciones adaptadas a tu vivienda."
            cta="Soluciones para particulares"
            asset={getObraAsset(13)}
            alt="Vivienda unifamiliar con paneles solares integrados por Solesluz"
            icon={Home}
            onClick={() => onNavigateRoute('/particulares')}
          />
        </div>
      </div>
    </section>
  );
}
