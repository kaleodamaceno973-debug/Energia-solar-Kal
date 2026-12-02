"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { formatEUR } from "@/lib/money";

type Piece = { slug: string; name: string; price_cents: number | null; images: string[]; brand: string | null } | null;
type KitPart = { name: string; quantity: number };

const STEPS = [
  {
    key: "panel",
    title: "Captar",
    text: "Los paneles convierten la luz en corriente continua. En un tejado orientado al sur, cada panel de 590 W produce unos 2,5 kWh en un día de verano.",
  },
  {
    key: "inverter",
    title: "Convertir",
    text: "El inversor transforma esa corriente en la de tu casa (230 V) y decide en cada momento si la usas, la guardas o la vendes a la red.",
  },
  {
    key: "battery",
    title: "Guardar",
    text: "La batería de litio almacena lo que sobra a mediodía para usarlo por la noche, y te da respaldo si se va la luz.",
  },
  {
    key: "kit",
    title: "Usar",
    text: "Todo junto, compatible y con esquema de conexión: enciendes la luz, cargas el coche o pones la lavadora con tu propio sol.",
  },
] as const;

export function Story({
  title,
  intro,
  pieces,
  kitParts,
}: {
  title: string;
  intro: string;
  pieces: { panel: Piece; inverter: Piece; battery: Piece; kit: Piece };
  kitParts: KitPart[];
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduced: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { reduced } = ctx.conditions as { reduced: boolean };
          const cards = gsap.utils.toArray<HTMLElement>(".story-card");
          const dots = gsap.utils.toArray<HTMLElement>(".story-dot");

          if (reduced || prefersReducedMotion()) {
            // Sin animación: todo dibujado, tarjetas en columna.
            gsap.set(".draw", { drawSVG: "100%" });
            return;
          }

          gsap.set(".draw", { drawSVG: "0%" });
          gsap.set(".appear", { autoAlpha: 0, scale: 0.85, transformOrigin: "50% 50%" });
          gsap.set(".battery-level", { scaleY: 0, transformOrigin: "50% 100%" });
          gsap.set(".flow", { autoAlpha: 0 });
          gsap.set(cards.slice(1), { autoAlpha: 0, yPercent: 12 });

          const setActive = (i: number) =>
            dots.forEach((d, j) => {
              d.dataset.active = String(j === i);
              d.dataset.done = String(j < i);
            });
          setActive(0);

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ".story-pin",
              start: "top top",
              end: () => `+=${window.innerHeight * 3.2}`,
              pin: true,
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => setActive(Math.min(3, Math.floor(self.progress * 4 * 0.999))),
            },
          });

          // 1 · Captar: casa, sol y paneles
          tl.to(".draw-house", { drawSVG: "100%", duration: 1, stagger: 0.08 })
            .to(".appear-sun", { autoAlpha: 1, scale: 1, duration: 0.5 }, "<0.2")
            .to(".draw-rays", { drawSVG: "100%", duration: 0.6, stagger: 0.04 }, "<")
            .to(".draw-panels", { drawSVG: "100%", duration: 0.8, stagger: 0.1 }, "<0.2")
            .to(".panel-fill", { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.1 }, "<0.3")
            // 2 · Convertir
            .to(cards[0], { autoAlpha: 0, yPercent: -10, duration: 0.4 }, "+=0.3")
            .to(cards[1], { autoAlpha: 1, yPercent: 0, duration: 0.5 }, "<0.15")
            .to(".draw-wire-1", { drawSVG: "100%", duration: 0.8 }, "<")
            .to(".draw-inverter", { drawSVG: "100%", duration: 0.7, stagger: 0.06 }, "<0.4")
            .to(".flow-1", { autoAlpha: 1, duration: 0.3 }, "<0.3")
            .to(".appear-inverter", { autoAlpha: 1, scale: 1, duration: 0.4 }, "<")
            // 3 · Guardar
            .to(cards[1], { autoAlpha: 0, yPercent: -10, duration: 0.4 }, "+=0.3")
            .to(cards[2], { autoAlpha: 1, yPercent: 0, duration: 0.5 }, "<0.15")
            .to(".draw-wire-2", { drawSVG: "100%", duration: 0.5 }, "<")
            .to(".draw-battery", { drawSVG: "100%", duration: 0.6, stagger: 0.06 }, "<0.3")
            .to(".battery-level", { scaleY: 1, duration: 1, ease: "power1.inOut" }, "<0.3")
            .to(".flow-2", { autoAlpha: 1, duration: 0.3 }, "<")
            // 4 · Usar
            .to(cards[2], { autoAlpha: 0, yPercent: -10, duration: 0.4 }, "+=0.3")
            .to(cards[3], { autoAlpha: 1, yPercent: 0, duration: 0.5 }, "<0.15")
            .to(".draw-wire-3", { drawSVG: "100%", duration: 0.6 }, "<")
            .to(".draw-home", { drawSVG: "100%", duration: 0.6, stagger: 0.06 }, "<0.3")
            .to(".flow-3", { autoAlpha: 1, duration: 0.3 }, "<0.2")
            .to(".appear-bulb", { autoAlpha: 1, scale: 1, duration: 0.4 }, "<0.2")
            .to(".appear-glow", { autoAlpha: 1, scale: 1, duration: 0.6 }, "<")
            .to({}, { duration: 0.6 });

          // Pulsos de energía por los cables (bucle independiente del scroll)
          gsap.to(".flow", { strokeDashoffset: -40, duration: 1, repeat: -1, ease: "none" });
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  const cards = STEPS.map((s) => ({ ...s, piece: pieces[s.key] }));

  return (
    <section ref={root} id="como-funciona" className="relative bg-noche text-white" aria-labelledby="story-title">
      <div className="container-x pt-24 pb-10 sm:pt-32">
        <h2 id="story-title" className="max-w-3xl font-display text-title font-bold">
          {title}
        </h2>
        <p className="mt-5 max-w-xl text-lead text-white/70">{intro}</p>
      </div>

      <div className="story-pin relative flex min-h-[100svh] items-center overflow-hidden">
        <div aria-hidden className="cells pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_60%_at_40%_50%,black,transparent)]" />
        <div className="container-x relative grid w-full items-center gap-6 py-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          {/* Dibujo técnico */}
          <div className="relative mx-auto w-full max-w-[40rem]">
            <SystemDrawing />
          </div>

          {/* Pasos */}
          <div className="relative">
            <ol className="mb-5 flex gap-2" aria-label="Pasos">
              {STEPS.map((s, i) => (
                <li
                  key={s.key}
                  className="story-dot group flex items-center gap-2 text-sm text-white/45 transition-colors data-[active=true]:text-sol-claro data-[done=true]:text-white/80"
                >
                  <span className="grid size-7 place-items-center rounded-full ring-1 ring-current font-semibold tabular-nums">{i + 1}</span>
                  <span className="hidden sm:inline">{s.title}</span>
                </li>
              ))}
            </ol>
            <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
              {cards.map((c, i) => (
                <article key={c.key} className="story-card rounded-[1.75rem] bg-white/[0.06] p-5 ring-1 ring-white/12 backdrop-blur-md sm:p-7">
                  <h3 className="font-display text-3xl font-bold sm:text-4xl">
                    <span className="mr-2 text-sol">{i + 1}.</span>
                    {c.title}
                  </h3>
                  <p className="mt-3 text-white/75 sm:text-lg">{c.text}</p>
                  {c.piece ? (
                    <Link
                      href={`/producto/${c.piece.slug}`}
                      className="mt-5 flex items-center gap-4 rounded-2xl bg-white p-3 text-tinta transition hover:-translate-y-0.5 hover:shadow-xl"
                    >
                      <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-white sm:size-20">
                        {c.piece.images[0] ? (
                          <Image referrerPolicy="no-referrer" src={c.piece.images[0]} alt="" fill sizes="80px" className="object-contain" />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-[0.9375rem] leading-snug font-medium">{c.piece.name}</span>
                        <span className="mt-1 block font-display text-xl font-bold">{formatEUR(c.piece.price_cents)}</span>
                      </span>
                    </Link>
                  ) : null}
                  {c.key === "kit" && kitParts.length ? (
                    <p className="mt-3 text-sm text-white/60">
                      Incluye {kitParts.slice(0, 4).map((p) => `${p.quantity} × ${shorten(p.name)}`).join(", ")}
                      {kitParts.length > 4 ? ` y ${kitParts.length - 4} piezas más` : ""}.
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Redondeo fijo para que servidor y navegador generen el mismo SVG. */
const round = (n: number) => Math.round(n * 100) / 100;

function shorten(name: string) {
  return name.replace(/\s+/g, " ").split(" ").slice(0, 4).join(" ");
}

/** Esquema de la instalación en trazo técnico. Cada grupo se dibuja con el scroll. */
function SystemDrawing() {
  const stroke = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 600 520" className="h-auto w-full max-h-[52svh] lg:max-h-[72svh]" role="img" aria-label="Esquema: paneles en el tejado, inversor, batería y consumo de la casa">
      <defs>
        <radialGradient id="sunGrad">
          <stop offset="0" stopColor="#ffe39a" />
          <stop offset="0.6" stopColor="#f7a600" />
          <stop offset="1" stopColor="#f2711c" />
        </radialGradient>
        <radialGradient id="bulbGlow">
          <stop offset="0" stopColor="#ffd23f" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd23f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="panelGrad" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#4f86ee" />
          <stop offset="1" stopColor="#1e56c8" />
        </linearGradient>
      </defs>

      {/* Sol */}
      <g className="appear appear-sun">
        <circle cx="92" cy="86" r="30" fill="url(#sunGrad)" />
      </g>
      <g stroke="#ffd23f" strokeWidth="3" {...stroke}>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <line
              key={i}
              className="draw draw-rays"
              x1={round(92 + Math.cos(a) * 40)}
              y1={round(86 + Math.sin(a) * 40)}
              x2={round(92 + Math.cos(a) * 54)}
              y2={round(86 + Math.sin(a) * 54)}
            />
          );
        })}
      </g>

      {/* Casa */}
      <g stroke="#cfe0ff" strokeWidth="2.5" {...stroke}>
        <path className="draw draw-house" d="M20 470 H580" />
        <path className="draw draw-house" d="M150 470 V262 M450 262 V470" />
        <path className="draw draw-house" d="M120 266 L300 126 L480 266" />
        <path className="draw draw-house" d="M200 470 V410 H250 V470" />
      </g>

      {/* Paneles en el agua derecha del tejado */}
      <g transform="translate(300 126) rotate(37.87)">
        {[30, 100, 170].map((x) => (
          <g key={x}>
            <rect className="appear panel-fill" x={x} y={-22} width={62} height={16} rx="2" fill="url(#panelGrad)" opacity="0.9" />
            <rect className="draw draw-panels" x={x} y={-22} width={62} height={16} rx="2" stroke="#9fc0ff" strokeWidth="2" fill="none" />
            <path className="draw draw-panels" d={`M${x + 15.5} -22 V-6 M${x + 31} -22 V-6 M${x + 46.5} -22 V-6 M${x} -14 H${x + 62}`} stroke="#9fc0ff" strokeWidth="1" fill="none" />
          </g>
        ))}
      </g>

      {/* Cable 1: paneles → inversor */}
      <path className="draw draw-wire-1" d="M430 230 V250 H300 V300 H262" stroke="#f7a600" strokeWidth="2.5" {...stroke} />
      <path className="flow flow-1" d="M430 230 V250 H300 V300 H262" stroke="#ffd23f" strokeWidth="3" strokeDasharray="6 14" {...stroke} />

      {/* Inversor */}
      <g stroke="#cfe0ff" strokeWidth="2.5" {...stroke}>
        <rect className="draw draw-inverter" x="182" y="282" width="80" height="96" rx="8" />
        <rect className="draw draw-inverter" x="196" y="296" width="52" height="24" rx="3" />
        <path className="draw draw-inverter" d="M200 344 h44 M200 356 h30" />
      </g>
      <g className="appear appear-inverter">
        <rect x="198" y="298" width="48" height="20" rx="2" fill="#3fa535" opacity="0.85" />
        <text x="222" y="312" textAnchor="middle" fontSize="11" fontWeight="700" fill="#071634" fontFamily="system-ui">
          230 V
        </text>
      </g>

      {/* Cable 2: inversor → batería */}
      <path className="draw draw-wire-2" d="M222 378 V398 H330 V372" stroke="#7bd36a" strokeWidth="2.5" {...stroke} />
      <path className="flow flow-2" d="M222 378 V398 H330 V372" stroke="#7bd36a" strokeWidth="3" strokeDasharray="6 14" {...stroke} />

      {/* Batería */}
      <g stroke="#cfe0ff" strokeWidth="2.5" {...stroke}>
        <rect className="draw draw-battery" x="300" y="292" width="60" height="80" rx="6" />
        <path className="draw draw-battery" d="M318 292 v-8 h24 v8" />
      </g>
      <rect className="battery-level" x="306" y="300" width="48" height="66" rx="3" fill="#3fa535" opacity="0.8" />

      {/* Cable 3: inversor → consumo */}
      <path className="draw draw-wire-3" d="M262 340 H280 V250 H400 V300" stroke="#f7a600" strokeWidth="2.5" {...stroke} />
      <path className="flow flow-3" d="M262 340 H280 V250 H400 V300" stroke="#ffd23f" strokeWidth="3" strokeDasharray="6 14" {...stroke} />

      {/* Bombilla y enchufe */}
      <circle className="appear appear-glow" cx="400" cy="320" r="44" fill="url(#bulbGlow)" />
      <g stroke="#cfe0ff" strokeWidth="2.5" {...stroke}>
        <path className="draw draw-home" d="M388 330 a14 14 0 1 1 24 0 v10 h-24z M392 346 h16" />
        <rect className="draw draw-home" x="380" y="400" width="40" height="40" rx="8" />
        <path className="draw draw-home" d="M393 414 v8 M407 414 v8" />
      </g>
      <path className="appear appear-bulb" d="M388 330 a14 14 0 1 1 24 0 v10 h-24z" fill="#ffd23f" />
    </svg>
  );
}
