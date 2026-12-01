import { useEffect } from 'react';
import { ArrowRight, MessageCircle, X } from 'lucide-react';
import {
  buildSolesluzWhatsApp,
  type SolesluzService,
} from '../data/solesluzData';
import { ResponsiveWebP } from './ResponsiveWebP';
import { solarSound } from '../lib/sound';

interface ServiceDetailModalProps {
  service: SolesluzService | null;
  onClose: () => void;
  onGoToContact: (serviceTitle: string) => void;
}

export function ServiceDetailModal({
  service,
  onClose,
  onGoToContact,
}: ServiceDetailModalProps) {
  useEffect(() => {
    if (!service) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [service, onClose]);

  if (!service) return null;

  const waUrl = buildSolesluzWhatsApp(
    `Hola Solesluz, me interesa recibir información y estudio personalizado sobre: ${service.title}.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      className="fixed inset-0 z-[140] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl overflow-hidden bg-white text-[#111111] shadow-2xl border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 sm:h-64 bg-stone-100">
          <ResponsiveWebP
            asset={service.asset}
            alt={service.alt}
            sizes="672px"
            priority
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle de servicio"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF6900]">
            Servicio técnico Solesluz
          </p>
          <h3
            id="service-modal-title"
            className="font-display font-extrabold text-2xl sm:text-3xl text-[#111111]"
          >
            {service.title}
          </h3>
          <p className="text-sm sm:text-base text-[#5C5C5C] leading-relaxed">
            {service.detail}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => solarSound.playTap()}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm px-5 py-3.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Solicitar información por WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => {
                solarSound.playTap();
                const title = service.title;
                onClose();
                onGoToContact(title);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-sm px-5 py-3.5 transition-colors cursor-pointer"
            >
              <span>Pedir presupuesto</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
