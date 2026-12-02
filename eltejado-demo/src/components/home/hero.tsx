"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowDown, Star } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { HeroScene } from "@/components/home/hero-scene";

type Props = {
  title: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  reviews: number;
  products: number;
};

export function Hero({ title, subtitle, primaryCta, secondaryCta, reviews, products }: Props) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webgl, setWebgl] = useState<"loading" | "ready" | "fallback">("loading");

  useGSAP(
    (_ctx, contextSafe) => {
      const section = root.current!;
      const canvas = canvasRef.current!;
      const reduced = prefersReducedMotion();
      let scene = null as HeroScene | null;
      let disposed = false;
      const state = { progress: 0 };

      // --- 3D: se descarga y arranca cuando el navegador queda libre, para no frenar la primera pintura
      const hasIdle = typeof window.requestIdleCallback === "function";
      const idle = (cb: () => void) => (hasIdle ? window.requestIdleCallback(cb, { timeout: 1800 }) : setTimeout(cb, 600));
      const idleId = idle(() =>
      import("@/components/home/webgl-support")
        .then(({ supportsWebGL }) => {
          if (disposed) return null;
          if (!supportsWebGL()) {
            setWebgl("fallback");
            return null;
          }
          return import("@/components/home/hero-scene");
        })
        .then((mod) => {
          if (!mod || disposed) return;
          const { HeroScene } = mod;
          try {
            const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4 || window.innerWidth < 640;
            scene = new HeroScene(canvas, { reducedMotion: reduced, lowPower });
            scene.setProgress(state.progress);
            scene.start();
            setWebgl("ready");
          } catch {
            setWebgl("fallback");
          }
        })
        .catch(() => setWebgl("fallback")),
      );

      // Pausa el 3D cuando no se ve (otra pestaña o fuera de pantalla)
      const io = new IntersectionObserver(([entry]) => {
        if (!scene) return;
        if (entry.isIntersecting && document.visibilityState === "visible") scene.start();
        else scene.stop();
      });
      io.observe(section);
      const onVisibility = () => {
        if (!scene) return;
        if (document.visibilityState === "visible") scene.start();
        else scene.stop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      const onResize = () => scene?.resize();
      window.addEventListener("resize", onResize);

      // Parallax con ratón o dedo
      const onPointer = contextSafe!((e: PointerEvent) => {
        const r = section.getBoundingClientRect();
        scene?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
      });
      section.addEventListener("pointermove", onPointer, { passive: true });

      // --- Entrada: el sol empieza a asomar. El titular entra con CSS (.hero-title) para pintarse
      // antes de que cargue el JavaScript: es el elemento LCP de la página.
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (reduced) {
        state.progress = 0.35;
        scene?.setProgress(0.35);
      } else {
        tl.to(state, { progress: 0.22, duration: 2.4, ease: "sine.inOut", onUpdate: () => scene?.setProgress(state.progress) }, 0).from(
          ".hero-fade",
          { autoAlpha: 0, y: 24, duration: 1, stagger: 0.08 },
          0.35,
        );
      }

      // --- Scroll: la sección se fija y el sol sale mientras bajas
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=90%",
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              state.progress = 0.22 + self.progress * 0.78;
              scene?.setProgress(state.progress);
            },
          },
        });
        st.to(".hero-copy", { yPercent: -18, autoAlpha: 0, ease: "power1.in" }, 0.35).to(".hero-hint", { autoAlpha: 0 }, 0);
      });

      return () => {
        disposed = true;
        if (hasIdle) window.cancelIdleCallback(idleId as number);
        else clearTimeout(idleId);
        io.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("resize", onResize);
        section.removeEventListener("pointermove", onPointer);
        mm.revert();
        scene?.dispose();
        ScrollTrigger.refresh();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative isolate min-h-[100svh] overflow-hidden sm:h-[100svh] sm:min-h-[40rem] bg-noche text-white" aria-labelledby="hero-title">
      {/* Fondo de respaldo: se ve mientras carga el 3D o si el navegador no tiene WebGL */}
      <div
        aria-hidden
        className={`absolute inset-0 transition-opacity duration-1000 ${webgl === "ready" ? "opacity-0" : "opacity-100"}`}
        style={{
          background:
            "radial-gradient(60% 45% at 22% 78%, rgb(247 166 0 / 0.55), transparent 70%), linear-gradient(180deg, #050f26 0%, #0b1e46 55%, #2b3f7a 80%, #f2711c 120%)",
        }}
      />
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-noche/95 via-noche/60 sm:h-1/2 sm:from-noche/85 sm:via-noche/35 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-3/5 bg-gradient-to-r from-noche/75 via-noche/35 to-transparent sm:block" />

      <div className="hero-copy container-x relative flex min-h-[100svh] flex-col justify-end pt-28 sm:h-full sm:min-h-0 pb-[max(4.5rem,env(safe-area-inset-bottom))] sm:justify-center sm:pb-16">
        <div className="max-w-[46rem]">
          <p className="hero-fade mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm text-white/90 ring-1 ring-white/15 backdrop-blur">
            <span className="flex text-sol-claro" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-current" />
              ))}
            </span>
            {reviews} reseñas excelentes en Google
          </p>
          <h1 id="hero-title" className="hero-title font-display text-display font-extrabold tracking-[-0.035em]">
            {title}
          </h1>
          <p className="hero-fade mt-6 max-w-xl text-lead text-white/80">{subtitle}</p>
          <div className="hero-fade mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/tienda?cat=kits-solares" className="btn btn-sol text-base">
              {primaryCta}
            </Link>
            <Link href="/contacto?motivo=estudio" className="btn btn-ghost-light text-base">
              {secondaryCta}
            </Link>
          </div>
          <p className="hero-fade mt-6 text-sm text-white/60">
            {products.toLocaleString("es-ES")} productos con precio e IVA incluido · Envío a toda la península
          </p>
        </div>
      </div>

      <div className="hero-hint pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-white/60 sm:flex">
        Desliza para que salga el sol
        <ArrowDown className="size-4 animate-bounce" aria-hidden />
      </div>
    </section>
  );
}
