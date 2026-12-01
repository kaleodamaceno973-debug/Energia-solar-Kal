import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPhoto } from '../data/solesluzData';
import { ResponsiveWebP } from './ResponsiveWebP';
import { solarSound } from '../lib/sound';

interface LightboxViewerProps {
  photos: GalleryPhoto[];
  currentIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function LightboxViewer({
  photos,
  currentIndex,
  onChangeIndex,
  onClose,
}: LightboxViewerProps) {
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (currentIndex === null || photos.length === 0) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        solarSound.playTap();
        onChangeIndex((currentIndex + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        solarSound.playTap();
        onChangeIndex((currentIndex - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, photos.length, onChangeIndex, onClose]);

  if (currentIndex === null || !photos[currentIndex]) return null;

  const photo = photos[currentIndex];
  const prev = () => {
    solarSound.playTap();
    onChangeIndex((currentIndex - 1 + photos.length) % photos.length);
  };
  const next = () => {
    solarSound.playTap();
    onChangeIndex((currentIndex + 1) % photos.length);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visor de obra ${currentIndex + 1} de ${photos.length}`}
      className="fixed inset-0 z-[145] bg-[#0D0D0D]/95 backdrop-blur-md text-white flex flex-col justify-between p-4 sm:p-6"
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const dx = endX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (dx > 50) prev();
        else if (dx < -50) next();
      }}
    >
      {/* Cabecera del visor */}
      <div
        className="flex items-center justify-between gap-4 max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 text-xs sm:text-sm font-bold">
          <span className="px-3 py-1 rounded-xl bg-[#F9A210] text-[#111111] tabular-nums">
            {currentIndex + 1} / {photos.length}
          </span>
          <span className="text-stone-300 truncate">
            {photo.categoryLabel} · {photo.location}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar visor (Escape)"
          className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Imagen principal con flechas */}
      <div
        className="relative flex-1 min-h-0 max-w-6xl w-full mx-auto flex items-center justify-center my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={prev}
          aria-label="Foto anterior"
          className="hidden sm:flex absolute left-2 z-10 w-12 h-12 rounded-full bg-black/65 hover:bg-[#F9A210] hover:text-[#111111] text-white items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" aria-hidden="true" />
        </button>

        <div className="w-full h-full max-h-[74vh] rounded-2xl overflow-hidden bg-black flex items-center justify-center">
          <ResponsiveWebP
            asset={photo.asset}
            alt={photo.alt}
            sizes="95vw"
            priority
            className="max-w-full max-h-[74vh] object-contain"
          />
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Siguiente foto"
          className="hidden sm:flex absolute right-2 z-10 w-12 h-12 rounded-full bg-black/65 hover:bg-[#F9A210] hover:text-[#111111] text-white items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" aria-hidden="true" />
        </button>
      </div>

      {/* Pie del visor + botones táctiles móvil */}
      <div
        className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm sm:text-base font-semibold text-white text-center sm:text-left">
          {photo.title}
        </p>

        <div className="flex sm:hidden items-center gap-3">
          <button
            type="button"
            onClick={prev}
            className="px-4 py-2 rounded-xl bg-white/15 text-sm font-bold flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Anterior
          </button>
          <button
            type="button"
            onClick={next}
            className="px-4 py-2 rounded-xl bg-[#F9A210] text-[#111111] text-sm font-bold flex items-center gap-1"
          >
            Siguiente <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
