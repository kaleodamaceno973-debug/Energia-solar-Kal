import { Mail, MapPin, Phone } from 'lucide-react';
import { SOLESLUZ_CONTACT, SOLESLUZ_SERVICES } from '../data/solesluzData';
import { SolesluzLogo } from './SolesluzLogo';
import { solarSound } from '../lib/sound';

interface SiteFooterProps {
  onNavigateRoute: (to: string) => void;
}

const MENU_LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/empresas', label: 'Empresas y pymes' },
  { to: '/particulares', label: 'Particulares' },
  { to: '/simulador', label: 'Simulador de ahorro' },
  { to: '/contacto', label: 'Contacto' },
];

const LEGAL_LINKS = [
  { to: '/legal/accesibilidad', label: 'Accesibilidad' },
  { to: '/legal/proteccion-de-datos', label: 'Protección de datos' },
  { to: '/legal/cookies', label: 'Cookies' },
  { to: '/legal/aviso-legal', label: 'Aviso legal' },
  { to: '/legal/privacidad', label: 'Privacidad' },
];

export function SiteFooter({ onNavigateRoute }: SiteFooterProps) {
  return (
    <footer className="relative z-50 bg-[#0D0D0D] text-stone-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Columna 1: Logo SVG animado y descripción */}
          <div className="md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => {
                solarSound.playTap();
                onNavigateRoute('/');
              }}
              className="inline-flex cursor-pointer"
              aria-label="Volver arriba en Solesluz"
            >
              <SolesluzLogo tone="light" />
            </button>
            <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
              Más de 20 años de experiencia en asesoría energética e instalación de placas solares para empresas y particulares. Más de 200 instalaciones ejecutadas en toda España.
            </p>
            <p className="text-xs font-medium text-[#F9A210]">
              Propuesta de diseño · Web no oficial
            </p>
          </div>

          {/* Columna 2: Menú de páginas */}
          <div className="md:col-span-2 space-y-3 text-sm">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F9A210]">
              Navegación
            </p>
            <ul className="space-y-2.5">
              {MENU_LINKS.map((item) => (
                <li key={item.to}>
                  <button
                    type="button"
                    onClick={() => {
                      solarSound.playTap();
                      onNavigateRoute(item.to);
                    }}
                    className="hover:text-[#F9A210] transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 3: Servicios */}
          <div className="md:col-span-3 space-y-3 text-sm">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F9A210]">
              Servicios
            </p>
            <ul className="space-y-2 text-stone-300">
              {SOLESLUZ_SERVICES.map((svc) => (
                <li key={svc.id}>
                  <button
                    type="button"
                    onClick={() => {
                      solarSound.playTap();
                      onNavigateRoute(
                        svc.id === 'asesoria' || svc.id === 'optimizacion'
                          ? '/empresas'
                          : '/particulares'
                      );
                    }}
                    className="hover:text-[#F9A210] transition-colors cursor-pointer text-left"
                  >
                    {svc.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 4: Contacto Albacete */}
          <div className="md:col-span-3 space-y-3 text-sm">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F9A210]">
              Contacto directo
            </p>
            <a
              href={`tel:${SOLESLUZ_CONTACT.phoneTel}`}
              onClick={() => solarSound.playTap()}
              className="flex items-center gap-2.5 text-white font-bold hover:text-[#F9A210] tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#F9A210] shrink-0" aria-hidden="true" />
              <span>{SOLESLUZ_CONTACT.phoneIntl}</span>
            </a>
            <a
              href={`mailto:${SOLESLUZ_CONTACT.email}`}
              className="flex items-center gap-2.5 text-stone-300 hover:text-[#F9A210]"
            >
              <Mail className="w-4 h-4 text-[#F9A210] shrink-0" aria-hidden="true" />
              <span>{SOLESLUZ_CONTACT.email}</span>
            </a>
            <p className="flex items-start gap-2.5 text-xs text-stone-400 leading-relaxed">
              <MapPin className="w-4 h-4 text-[#F9A210] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{SOLESLUZ_CONTACT.address}</span>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-400">
          <p>© Solesluz Soluciones Solares SL · Propuesta de diseño · Web no oficial</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => {
                  solarSound.playTap();
                  onNavigateRoute(item.to);
                }}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
