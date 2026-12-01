import { useEffect, useRef, useState } from 'react';
import { Menu, Phone, Volume2, VolumeX, X } from 'lucide-react';
import { SOLESLUZ_CONTACT } from '../data/solesluzData';
import { SolesluzLogo } from './SolesluzLogo';
import { solarSound } from '../lib/sound';

interface SiteHeaderProps {
  currentPath: string;
  onNavigateRoute: (to: string) => void;
  muted: boolean;
  onToggleMute: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Inicio' },
  { to: '/empresas', label: 'Empresas' },
  { to: '/particulares', label: 'Particulares' },
  { to: '/simulador', label: 'Simulador' },
  { to: '/contacto', label: 'Contacto' },
];

export function SiteHeader({
  currentPath,
  onNavigateRoute,
  muted,
  onToggleMute,
}: SiteHeaderProps) {
  const isHome = currentPath === '/';
  const [scrolled, setScrolled] = useState(!isHome);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    setMobileOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const now = performance.now();
      const dt = Math.max(16, now - lastTimeRef.current);
      const dy = y - lastYRef.current;
      const velocity = (dy / dt) * 1000;

      setScrolled(!isHome || y > 80);

      if (dy > 8 && velocity > 420 && y > 160) {
        setHidden(true);
      } else if (dy < -4 || y <= 80) {
        setHidden(false);
      }

      lastYRef.current = y;
      lastTimeRef.current = now;
    };

    lastYRef.current = window.scrollY;
    lastTimeRef.current = performance.now();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  const overHeroTransparent = isHome && !scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-[110] transition-transform duration-300 ease-out will-change-transform ${
        hidden && !mobileOpen ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Aviso discreto Propuesta de diseño */}
      <div
        className={`text-[11px] font-medium px-4 py-1 text-center transition-colors duration-300 ${
          overHeroTransparent
            ? 'bg-black/45 text-white/85 backdrop-blur-sm'
            : 'bg-[#FFF8EC] text-[#5C5C5C] border-b border-amber-200/70'
        }`}
      >
        Propuesta de diseño · Web no oficial · Solesluz Soluciones Solares SL (Albacete)
      </div>

      {/* Barra principal Top Bar Contract (3 zonas: Marca — 5 enlaces — Acción) */}
      <div
        className={`transition-all duration-300 ${
          overHeroTransparent
            ? 'bg-gradient-to-b from-black/55 to-transparent text-white'
            : 'bg-white/94 backdrop-blur-md text-[#111111] border-b border-stone-200/80 shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-6">
          {/* Zona 1: Logotipo SVG Solesluz */}
          <button
            type="button"
            onClick={() => {
              solarSound.playTap();
              onNavigateRoute('/');
            }}
            className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F9A210] rounded-lg"
            aria-label="Ir a inicio de Solesluz"
          >
            <SolesluzLogo
              tone={overHeroTransparent ? 'light' : 'dark'}
              compact
              spinningRays={false}
            />
          </button>

          {/* Zona 2: Enlaces limpios de una línea */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-7 text-sm font-semibold"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.to;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => {
                    solarSound.playTap();
                    onNavigateRoute(item.to);
                  }}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[#F9A210]'
                      : overHeroTransparent
                        ? 'text-white/92 hover:text-[#F9A210]'
                        : 'text-[#111111] hover:text-[#FF6900]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#F9A210]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: Acción principal "Llámanos" + silencio Web Audio */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activar sonidos' : 'Silenciar sonidos'}
              title={muted ? 'Activar sonidos' : 'Silenciar sonidos'}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                overHeroTransparent
                  ? 'bg-white/15 hover:bg-white/25 text-white'
                  : 'bg-[#FFF8EC] hover:bg-amber-100 text-[#111111]'
              }`}
            >
              {muted ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#F9A210]" aria-hidden="true" />
              )}
            </button>

            <a
              href={`tel:${SOLESLUZ_CONTACT.phoneTel}`}
              onClick={() => solarSound.playTap()}
              className="btn-sun-sheen inline-flex items-center gap-2 rounded-xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-xs sm:text-sm px-3.5 sm:px-5 py-2.5 transition-colors whitespace-nowrap shrink-0 shadow-md shadow-[#F9A210]/20"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Llámanos</span>
              <span className="hidden sm:inline tabular-nums">
                · {SOLESLUZ_CONTACT.phoneDisplay}
              </span>
            </a>

            <button
              type="button"
              onClick={() => {
                solarSound.playTap();
                setMobileOpen((v) => !v);
              }}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileOpen}
              className={`lg:hidden w-11 h-11 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                overHeroTransparent
                  ? 'bg-white/15 text-white'
                  : 'bg-[#FFF8EC] text-[#111111]'
              }`}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Menú desplegable móvil */}
        {mobileOpen && (
          <nav
            aria-label="Menú móvil"
            className="lg:hidden bg-white text-[#111111] border-t border-stone-200 px-4 py-4 space-y-1.5 shadow-xl"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.to;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => {
                    solarSound.playTap();
                    setMobileOpen(false);
                    onNavigateRoute(item.to);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl font-semibold text-base transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FFF8EC] text-[#FF6900]'
                      : 'hover:bg-stone-100 text-[#111111]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
