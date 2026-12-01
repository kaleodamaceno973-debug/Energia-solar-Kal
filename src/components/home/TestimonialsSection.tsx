import { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { CLIENT_REVIEWS } from '../../data/solesluzData';
import { solarSound } from '../../lib/sound';

export function TestimonialsSection() {
  const [index, setIndex] = useState(0);

  const prev = () => {
    solarSound.playTap();
    setIndex((i) => (i - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length);
  };

  const next = () => {
    solarSound.playTap();
    setIndex((i) => (i + 1) % CLIENT_REVIEWS.length);
  };

  return (
    <section
      id="opiniones"
      className="relative z-20 py-20 sm:py-24 bg-[#FFF8EC] border-t border-amber-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="reveal-fade text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
              Opiniones de ejemplo · Experiencia de clientes
            </p>
            <div className="mt-2 overflow-hidden">
              <h2 className="reveal-title-line font-display font-extrabold text-3xl sm:text-5xl uppercase text-[#111111]">
                Confianza medida en kilovatios ahorrados
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={prev}
              aria-label="Opinión anterior"
              className="w-11 h-11 rounded-xl bg-white border border-stone-200 hover:border-[#F9A210] text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Siguiente opinión"
              className="w-11 h-11 rounded-xl bg-white border border-stone-200 hover:border-[#F9A210] text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Carrusel horizontal de opiniones */}
        <div className="mt-10 overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out will-change-transform"
            style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
          >
            {CLIENT_REVIEWS.map((rev) => (
              <article
                key={rev.name}
                className="w-full shrink-0 px-1"
              >
                <div className="rounded-3xl bg-white border border-stone-200 p-7 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex items-center gap-1 text-[#F9A210]">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <Star
                          key={star}
                          className="w-4 h-4 fill-[#F9A210]"
                          aria-hidden="true"
                        />
                      ))}
                      <span className="ml-2 text-xs font-semibold text-[#5C5C5C]">
                        Opiniones de ejemplo
                      </span>
                    </div>

                    <blockquote className="font-display font-bold text-lg sm:text-2xl text-[#111111] leading-snug">
                      “{rev.quote}”
                    </blockquote>
                  </div>

                  <div className="lg:col-span-4 flex items-center gap-4 lg:border-l lg:border-stone-200 lg:pl-8">
                    <div className="w-14 h-14 rounded-2xl solesluz-gradient text-[#111111] font-display font-extrabold text-lg flex items-center justify-center shrink-0">
                      {rev.initials}
                    </div>
                    <div>
                      <p className="font-display font-extrabold text-base text-[#111111]">
                        {rev.name}
                      </p>
                      <p className="text-xs text-[#5C5C5C] mt-0.5">{rev.role}</p>
                      <p className="text-xs font-bold text-[#FF6900] mt-1">
                        {rev.savings}
                      </p>
                    </div>
                    <Quote
                      className="hidden xl:block w-8 h-8 text-[#F9A210]/30 ml-auto shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-5 flex justify-center gap-2">
          {CLIENT_REVIEWS.map((r, i) => (
            <button
              key={r.name}
              type="button"
              onClick={() => {
                solarSound.playTap();
                setIndex(i);
              }}
              aria-label={`Ver opinión ${i + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === index ? 'w-7 bg-[#F9A210]' : 'w-2 bg-stone-300'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
