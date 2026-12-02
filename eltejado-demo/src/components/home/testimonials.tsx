import { Star } from "lucide-react";
import type { Testimonial } from "@/lib/site-content-defaults";

/** Dos filas de reseñas en movimiento continuo; se pausa al pasar el ratón o con foco. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];
  return (
    <div className="space-y-4 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
      {rows.map((row, r) => (
        <div key={r} className="group flex overflow-hidden">
          <ul
            className={`flex w-max animate-marquee gap-4 pr-4 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none ${
              r === 1 ? "[animation-direction:reverse]" : ""
            }`}
          >
            {[...row, ...row].map((t, i) => (
              <li
                key={`${t.name}-${i}`}
                aria-hidden={i >= row.length}
                className="w-[19rem] shrink-0 rounded-[1.5rem] bg-white p-6 ring-1 ring-linea sm:w-[24rem]"
              >
                <div className="flex text-sol" aria-label="5 de 5 estrellas">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="size-4 fill-current" aria-hidden />
                  ))}
                </div>
                <blockquote className="mt-3 text-[0.9375rem] leading-relaxed">«{t.text}»</blockquote>
                <p className="mt-4 text-sm font-semibold">
                  {t.name} <span className="font-normal text-tinta-2">· Google</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
