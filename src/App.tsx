import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { IntroReveal } from './components/IntroReveal';
import { CursorAndTransition } from './components/CursorAndTransition';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { LightboxViewer } from './components/LightboxViewer';
import { HomePage } from './pages/HomePage';
import { EmpresasPage } from './pages/EmpresasPage';
import { ParticularesPage } from './pages/ParticularesPage';
import { SimuladorPage } from './pages/SimuladorPage';
import { ContactoPage } from './pages/ContactoPage';
import { LegalPage } from './pages/LegalPage';
import type { GalleryPhoto, SolesluzService } from './data/solesluzData';
import { solarSound } from './lib/sound';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

function SolesluzShell() {
  const location = useLocation();
  const navigate = useNavigate();

  const [muted, setMuted] = useState(false);
  const [curtainActive, setCurtainActive] = useState(false);
  const [selectedService, setSelectedService] = useState<SolesluzService | null>(
    null
  );
  const [lightboxState, setLightboxState] = useState<{
    photos: GalleryPhoto[];
    index: number | null;
  }>({ photos: [], index: null });
  const [prefillMessage, setPrefillMessage] = useState('');

  const lenisRef = useRef<Lenis | null>(null);

  // Activar Web Audio en el primer gesto del usuario
  useEffect(() => {
    const unlock = () => {
      solarSound.unlock();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Lenis conectado a GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Motor global de revelados al hacer scroll en cada cambio de ruta
  useEffect(() => {
    window.scrollTo(0, 0);
    lenisRef.current?.scrollTo(0, { immediate: true });

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1px)', () => {
      gsap.utils.toArray<HTMLElement>('.reveal-title-line').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 105, rotate: 2.5, opacity: 0 },
          {
            yPercent: 0,
            rotate: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      ScrollTrigger.batch('.reveal-fade', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 36, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        },
      });

      ScrollTrigger.batch('.reveal-img-wrap', {
        start: 'top 86%',
        once: true,
        onEnter: (batch) => {
          solarSound.playImageRevealWhoosh();
          gsap.fromTo(
            batch,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.9,
              stagger: 0.1,
              ease: 'expo.out',
              clearProps: 'clipPath',
            }
          );
          batch.forEach((wrap) => {
            const inner = wrap.querySelector('.reveal-img-inner');
            if (inner) {
              gsap.fromTo(
                inner,
                { scale: 1.25 },
                { scale: 1, duration: 1.05, ease: 'expo.out', clearProps: 'transform' }
              );
            }
          });
        },
      });

      ScrollTrigger.batch('.reveal-stagger-card', {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.68,
              stagger: 0.09,
              ease: 'back.out(1.2)',
              clearProps: 'transform,opacity',
            }
          );
        },
      });

      document
        .querySelectorAll<HTMLElement>('[data-counter-target]')
        .forEach((el) => {
          const target = Number(el.dataset.counterTarget || '0');
          const state = { v: 0 };
          ScrollTrigger.create({
            trigger: el,
            start: 'top 92%',
            once: true,
            onEnter: () => {
              gsap.to(state, {
                v: target,
                duration: 1.2,
                ease: 'power2.out',
                onUpdate: () => {
                  el.textContent = String(Math.round(state.v));
                },
                onComplete: () => {
                  el.textContent = String(target);
                },
              });
            },
          });
        });
    });

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    document.fonts?.ready.then(refresh);
    const t = window.setTimeout(refresh, 260);

    return () => {
      window.clearTimeout(t);
      mm.revert();
    };
  }, [location.pathname]);

  const handleNavigateRoute = useCallback(
    (to: string) => {
      if (to === location.pathname) {
        lenisRef.current?.scrollTo(0, { duration: 1 });
        if (!lenisRef.current) window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      solarSound.playWhoosh();
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReduced) {
        navigate(to);
        return;
      }

      setCurtainActive(true);
      window.setTimeout(() => {
        navigate(to);
      }, 220);
      window.setTimeout(() => {
        setCurtainActive(false);
      }, 540);
    },
    [location.pathname, navigate]
  );

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    solarSound.setMuted(next);
    if (!next) solarSound.playTap();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8EC] text-[#111111]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[160] focus:bg-[#F9A210] focus:text-[#111111] focus:px-4 focus:py-2 focus:rounded-xl focus:text-sm focus:font-bold"
      >
        Ir al contenido principal
      </a>

      <IntroReveal />
      <CursorAndTransition curtainActive={curtainActive} />
      <SiteHeader
        currentPath={location.pathname}
        onNavigateRoute={handleNavigateRoute}
        muted={muted}
        onToggleMute={handleToggleMute}
      />

      <main id="main-content" className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onNavigateRoute={handleNavigateRoute}
                onSelectService={setSelectedService}
                onOpenLightbox={(photos, idx) =>
                  setLightboxState({ photos, index: idx })
                }
              />
            }
          />
          <Route
            path="/empresas"
            element={
              <EmpresasPage
                onNavigateRoute={handleNavigateRoute}
                onPrefillContact={setPrefillMessage}
              />
            }
          />
          <Route
            path="/particulares"
            element={
              <ParticularesPage
                onNavigateRoute={handleNavigateRoute}
                onPrefillContact={setPrefillMessage}
              />
            }
          />
          <Route
            path="/simulador"
            element={
              <SimuladorPage
                onNavigateRoute={handleNavigateRoute}
                onPrefillContact={setPrefillMessage}
              />
            }
          />
          <Route
            path="/contacto"
            element={
              <ContactoPage
                prefillMessage={prefillMessage}
                onNavigateRoute={handleNavigateRoute}
              />
            }
          />
          <Route
            path="/legal/:slug"
            element={<LegalPage onNavigateRoute={handleNavigateRoute} />}
          />
          <Route
            path="*"
            element={
              <HomePage
                onNavigateRoute={handleNavigateRoute}
                onSelectService={setSelectedService}
                onOpenLightbox={(photos, idx) =>
                  setLightboxState({ photos, index: idx })
                }
              />
            }
          />
        </Routes>
      </main>

      <SiteFooter onNavigateRoute={handleNavigateRoute} />
      <FloatingWhatsApp />

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onGoToContact={(serviceTitle) => {
          setPrefillMessage(
            `Solicitud de información sobre el servicio: ${serviceTitle}.`
          );
          handleNavigateRoute('/contacto');
        }}
      />

      <LightboxViewer
        photos={lightboxState.photos}
        currentIndex={lightboxState.index}
        onChangeIndex={(nextIdx) =>
          setLightboxState((prev) => ({ ...prev, index: nextIdx }))
        }
        onClose={() => setLightboxState({ photos: [], index: null })}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <SolesluzShell />
      </BrowserRouter>
    </MotionConfig>
  );
}
