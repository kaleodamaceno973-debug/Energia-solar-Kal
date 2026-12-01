import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Expand, Images } from 'lucide-react';
import {
  GALLERY_FILTERS,
  GALLERY_PHOTOS,
  type GalleryCategory,
  type GalleryPhoto,
} from '../../data/solesluzData';
import { ResponsiveWebP } from '../ResponsiveWebP';
import { solarSound } from '../../lib/sound';

gsap.registerPlugin(ScrollTrigger);

interface GalleryBentoSectionProps {
  onOpenLightbox: (photos: GalleryPhoto[], index: number) => void;
}

export function GalleryBentoSection({ onOpenLightbox }: GalleryBentoSectionProps) {
  const [filter, setFilter] = useState<GalleryCategory>('todas');
  const [showAll, setShowAll] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const filteredPhotos = useMemo(() => {
    if (filter === 'todas') return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === filter);
  }, [filter]);

  const visiblePhotos = useMemo(() => {
    if (filter !== 'todas' || showAll) return filteredPhotos;
    return filteredPhotos.slice(0, 12);
  }, [filter, showAll, filteredPhotos]);

  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.bento-gallery-card', gridEl);
      ScrollTrigger.batch(items, {
        start: 'top 86%',
        once: true,
        onEnter: (batch) => {
          solarSound.playImageRevealWhoosh();
          gsap.fromTo(
            batch,
            { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              duration: 0.85,
              stagger: 0.08,
              ease: 'expo.out',
              clearProps: 'clipPath,opacity',
            }
          );
          batch.forEach((el) => {
            const img = el.querySelector('img');
            if (img) {
              gsap.fromTo(
                img,
                { scale: 1.3 },
                {
                  scale: 1,
                  duration: 1.05,
                  ease: 'expo.out',
                  clearProps: 'transform',
                }
              );
            }
          });
        },
      });
    }, gridRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [filter, showAll]);

  return (
    <section
      id="instalaciones"
      className="relative z-20 py-20 sm:py-24 bg-white border-t border-stone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="reveal-fade text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
              35 obras reales documentadas
            </p>
            <div className="mt-2 overflow-hidden">
              <h2 className="reveal-title-line font-display font-extrabold text-3xl sm:text-5xl uppercase text-[#111111]">
                Nuestras instalaciones
              </h2>
            </div>
            <p className="reveal-fade mt-2 text-sm sm:text-base text-[#5C5C5C]">
              Explora cubiertas de teja, azoteas lastradas, grandes naves industriales, pérgolas en fincas e inversores reales montados por Solesluz.
            </p>
          </div>

          {/* Filtros animados por categoría */}
          <div
            role="tablist"
            aria-label="Filtrar obras por categoría"
            className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#FFF8EC] border border-amber-200/70"
          >
            {GALLERY_FILTERS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    solarSound.playTap();
                    setFilter(tab.id);
                    setShowAll(tab.id !== 'todas');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#111111] text-white shadow-sm'
                      : 'text-[#5C5C5C] hover:text-[#111111]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rejilla Bento */}
        <div
          ref={gridRef}
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4 sm:gap-5"
        >
          {visiblePhotos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              data-cursor="view"
              onClick={() => {
                solarSound.playTap();
                onOpenLightbox(filteredPhotos, idx);
              }}
              className={`bento-gallery-card group relative rounded-2xl sm:rounded-3xl overflow-hidden bg-stone-100 text-left aspect-[4/3] md:aspect-auto md:h-72 ${photo.bentoSpan} cursor-pointer shadow-sm hover:shadow-xl transition-shadow`}
            >
              <ResponsiveWebP
                asset={photo.asset}
                alt={photo.alt}
                sizes="(max-width: 768px) 100vw, 45vw"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-106"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/18 to-transparent opacity-90 sm:opacity-75 sm:group-hover:opacity-95 transition-opacity"
              />

              <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-black/55 text-white flex items-center justify-center opacity-80 group-hover:opacity-100 group-hover:bg-[#F9A210] group-hover:text-[#111111] transition-colors">
                <Expand className="w-4 h-4" aria-hidden="true" />
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
                <p className="text-[11px] font-semibold text-[#FCB900] tracking-wide">
                  {photo.categoryLabel} · {photo.location}
                </p>
                <p className="mt-0.5 font-display font-bold text-sm sm:text-base leading-snug line-clamp-2">
                  {photo.title}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Botón "Ver todas" */}
        {filter === 'todas' && !showAll && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => {
                solarSound.playTap();
                setShowAll(true);
              }}
              className="btn-sun-sheen inline-flex items-center gap-2 rounded-2xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-sm px-7 py-3.5 transition-colors cursor-pointer shadow-lg"
            >
              <Images className="w-4 h-4" aria-hidden="true" />
              <span>Ver todas ({GALLERY_PHOTOS.length} instalaciones reales)</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
