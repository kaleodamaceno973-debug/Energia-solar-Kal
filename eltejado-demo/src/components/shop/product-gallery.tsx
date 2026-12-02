"use client";

import Image from "next/image";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const list = images.slice(0, 12);

  if (!list.length) {
    return <div className="cells grid aspect-square place-items-center rounded-[1.75rem] bg-marino text-white/60">Sin fotografía</div>;
  }

  const go = (d: number) => setIndex((i) => (i + d + list.length) % list.length);

  return (
    <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      <div
        className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-linea"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onPointerLeave={() => setZoom(null)}
        onClick={() => setOpen(true)}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={list[index]}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Image
              referrerPolicy="no-referrer"
              src={list[index]}
              alt={index === 0 ? name : `${name}, imagen ${index + 1}`}
              fill
              preload={index === 0}
              loading="eager"
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-contain p-6 transition-transform duration-200 ease-out"
              style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </motion.div>
        </AnimatePresence>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
          className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-white/90 shadow ring-1 ring-linea"
          aria-label="Ver imagen a pantalla completa"
        >
          <Expand className="size-5" aria-hidden />
        </button>
        {list.length > 1 ? (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow ring-1 ring-linea lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
              aria-label="Imagen anterior"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow ring-1 ring-linea lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
              aria-label="Imagen siguiente"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      {list.length > 1 ? (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Miniaturas">
          {list.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Ver imagen ${i + 1}`}
                aria-current={i === index}
                className={`relative block size-16 overflow-hidden rounded-xl bg-white ring-2 transition sm:size-20 ${
                  i === index ? "ring-panel" : "ring-transparent hover:ring-linea"
                }`}
              >
                <Image referrerPolicy="no-referrer" src={src} alt="" fill sizes="80px" className="object-contain p-1.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-noche/95" />
          <Dialog.Content
            className="fixed inset-0 z-[81] flex flex-col"
            aria-describedby={undefined}
            data-lenis-prevent
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
          >
            <Dialog.Title className="sr-only">{name}</Dialog.Title>
            <div className="flex items-center justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
              <p className="px-2 text-sm text-white/70 tabular-nums">
                {index + 1} / {list.length}
              </p>
              <Dialog.Close className="grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label="Cerrar">
                <X className="size-6" aria-hidden />
              </Dialog.Close>
            </div>
            <div className="relative flex-1">
              <Image referrerPolicy="no-referrer" src={list[index]} alt={name} fill sizes="100vw" className="object-contain p-4" />
              {list.length > 1 ? (
                <>
                  <button type="button" onClick={() => go(-1)} className="absolute top-1/2 left-3 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Imagen anterior">
                    <ChevronLeft className="size-6" aria-hidden />
                  </button>
                  <button type="button" onClick={() => go(1)} className="absolute top-1/2 right-3 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Imagen siguiente">
                    <ChevronRight className="size-6" aria-hidden />
                  </button>
                </>
              ) : null}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
