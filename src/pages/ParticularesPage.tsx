import { ArrowRight, Check, MessageCircle, Phone } from 'lucide-react';
import {
  PARTICULARES_BLOCKS,
  SOLESLUZ_CONTACT,
  buildSolesluzWhatsApp,
  getObraAsset,
} from '../data/solesluzData';
import { ResponsiveWebP } from '../components/ResponsiveWebP';
import { solarSound } from '../lib/sound';

interface ParticularesPageProps {
  onNavigateRoute: (to: string) => void;
  onPrefillContact: (text: string) => void;
}

export function ParticularesPage({
  onNavigateRoute,
  onPrefillContact,
}: ParticularesPageProps) {
  const waUrl = buildSolesluzWhatsApp(
    'Hola Solesluz, me gustaría pedir presupuesto de energía solar y ahorro para mi vivienda.'
  );

  return (
    <div className="bg-[#FFF8EC] pt-[100px] sm:pt-[108px]">
      {/* Hero Particulares con tejado de teja real */}
      <section className="relative bg-[#0D0D0D] text-white py-20 sm:py-28 overflow-hidden">
        <ResponsiveWebP
          asset={getObraAsset(10)}
          alt="Tejado de teja residencial equipado con paneles solares Solesluz"
          priority
          sizes="100vw"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D] via-[#0D0D0D]/80 to-[#0D0D0D]/35"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FCB900]">
              Autoconsumo residencial y hogares
            </p>
            <div className="overflow-hidden">
              <h1 className="reveal-title-line font-display font-extrabold text-3xl sm:text-6xl uppercase text-white leading-tight">
                Ahorra entre un 40 % y un 70 % en la luz de tu casa
              </h1>
            </div>
            <p className="reveal-fade text-base sm:text-lg text-stone-200 leading-relaxed">
              Optimizamos tu contrato eléctrico, integramos placas solares sobre teja o pérgola, aerotermia y punto de carga para tu vehículo con legalización completa.
            </p>

            <div className="pt-2 flex flex-wrap gap-3.5">
              <button
                type="button"
                onClick={() => {
                  solarSound.playTap();
                  onPrefillContact(
                    'Solicitud de estudio personalizado de placas solares y ahorro para vivienda particular.'
                  );
                  onNavigateRoute('/contacto');
                }}
                className="btn-sun-sheen inline-flex items-center gap-2 rounded-2xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-sm px-6 py-3.5 transition-colors cursor-pointer"
              >
                <span>Pedir presupuesto para mi casa</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  solarSound.playTap();
                  onNavigateRoute('/simulador');
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-white/12 hover:bg-white/22 border border-white/25 text-white font-bold text-sm px-6 py-3.5 transition-colors cursor-pointer"
              >
                <span>Calcular mi ahorro</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bloques residenciales */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-24">
          {PARTICULARES_BLOCKS.map((blk, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <div
                key={blk.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                <div
                  className={`lg:col-span-6 ${reverse ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <div className="reveal-img-wrap rounded-3xl overflow-hidden shadow-xl aspect-[4/3] bg-stone-200">
                    <ResponsiveWebP
                      asset={blk.asset}
                      alt={blk.alt}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="reveal-img-inner w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div
                  className={`lg:col-span-6 space-y-4 ${
                    reverse ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <p className="reveal-fade text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
                    {blk.eyebrow}
                  </p>
                  <div className="overflow-hidden">
                    <h2 className="reveal-title-line font-display font-extrabold text-2xl sm:text-4xl text-[#111111]">
                      {blk.title}
                    </h2>
                  </div>
                  <p className="reveal-fade text-sm sm:text-base text-[#5C5C5C] leading-relaxed">
                    {blk.desc}
                  </p>

                  <ul className="space-y-2.5 pt-2">
                    {blk.bullets.map((b) => (
                      <li
                        key={b}
                        className="reveal-stagger-card flex items-start gap-2.5 text-sm font-semibold text-[#111111]"
                      >
                        <Check
                          className="w-4 h-4 text-[#F9A210] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  {blk.note && (
                    <p className="text-xs text-[#5C5C5C]/80 italic">{blk.note}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Particulares */}
      <section className="py-16 bg-[#111111] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl uppercase text-white">
            Convierte tu tejado en ahorro desde el primer día
          </h2>
          <p className="text-sm sm:text-base text-stone-300 max-w-2xl mx-auto">
            Con la energía solar puedes reducir tu factura eléctrica entre un 40 % y un 70 %, además de revalorizar tu propiedad.
          </p>
          <div className="flex flex-wrap justify-center gap-3.5 pt-2">
            <a
              href={`tel:${SOLESLUZ_CONTACT.phoneTel}`}
              className="btn-sun-sheen inline-flex items-center gap-2 rounded-2xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-sm px-6 py-3.5 transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Llamar al {SOLESLUZ_CONTACT.phoneDisplay}</span>
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm px-6 py-3.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp viviendas</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
