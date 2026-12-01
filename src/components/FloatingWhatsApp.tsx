import { MessageCircle } from 'lucide-react';
import { buildSolesluzWhatsApp } from '../data/solesluzData';
import { solarSound } from '../lib/sound';

export function FloatingWhatsApp() {
  const url = buildSolesluzWhatsApp(
    'Hola Solesluz, me gustaría pedir asesoramiento o presupuesto personalizado.'
  );

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[115] group flex items-center gap-2.5">
      <span
        role="tooltip"
        className="pointer-events-none hidden sm:inline-flex items-center rounded-xl bg-[#111111] text-white text-xs font-semibold px-3 py-1.5 shadow-lg opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-200"
      >
        ¿Te ayudamos?
      </span>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => solarSound.playTap()}
        aria-label="Contactar por WhatsApp con Solesluz (+34 644 052 704)"
        className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-xl shadow-[#25D366]/35 transition-transform duration-200 hover:scale-105"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#25D366]/45 animate-ping motion-reduce:hidden"
        />
        <MessageCircle className="relative w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
      </a>
    </div>
  );
}
