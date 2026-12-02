"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export function Counters({ items }: { items: { value: number; suffix?: string; label: string }[] }) {
  const root = useRef<HTMLDListElement>(null);
  useGSAP(
    () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-count]");
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        els.forEach((el) => {
          const end = Number(el.dataset.count);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: end,
            duration: 2,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onUpdate: () => {
              el.textContent = Math.round(obj.v).toLocaleString("es-ES");
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <dl ref={root} className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
      {items.map((it) => (
        <div key={it.label} className="border-t-2 border-sol pt-5">
          <dd className="font-display text-5xl font-bold tracking-tight tabular-nums sm:text-6xl">
            <span data-count={it.value}>{it.value.toLocaleString("es-ES")}</span>
            {it.suffix}
          </dd>
          <dt className="mt-2 text-tinta-2">{it.label}</dt>
        </div>
      ))}
    </dl>
  );
}
