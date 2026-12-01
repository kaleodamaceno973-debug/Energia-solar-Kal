import { ArrowLeft } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { SOLESLUZ_CONTACT, type LegalSlug } from '../data/solesluzData';
import { solarSound } from '../lib/sound';

interface LegalPageProps {
  onNavigateRoute: (to: string) => void;
}

const LEGAL_COPY: Record<
  LegalSlug,
  { title: string; updated: string; paragraphs: string[] }
> = {
  'aviso-legal': {
    title: 'Aviso Legal',
    updated: 'Propuesta de diseño · Web no oficial',
    paragraphs: [
      `Titular mostrado en esta propuesta de diseño: ${SOLESLUZ_CONTACT.brand}, con domicilio de referencia en ${SOLESLUZ_CONTACT.address}, teléfono ${SOLESLUZ_CONTACT.phoneIntl} y correo ${SOLESLUZ_CONTACT.email}.`,
      'Esta web constituye únicamente una propuesta de diseño visual y funcional (web no oficial). No recoge datos personales en servidores propios: el envío de formularios prepara un mensaje directo para WhatsApp bajo control exclusivo del usuario.',
      'El contenido gráfico incluye obras fotovoltaicas reales de referencia y marcas de ejemplo debidamente identificadas.',
    ],
  },
  privacidad: {
    title: 'Política de Privacidad',
    updated: 'Protección de datos en esta propuesta',
    paragraphs: [
      `En esta demostración para ${SOLESLUZ_CONTACT.brand} no almacenamos formularios ni datos de contacto en bases de datos ni cookies de seguimiento comercial.`,
      `Si decides pulsar el botón de envío por WhatsApp o contactar con ${SOLESLUZ_CONTACT.email}, el tratamiento de tu consulta se realizará directamente entre tu dispositivo y los canales oficiales de atención de Solesluz.`,
      'Puedes solicitar en cualquier momento aclaración o supresión de comunicaciones mediante el correo de contacto oficial.',
    ],
  },
  cookies: {
    title: 'Política de Cookies',
    updated: 'Uso técnico mínimo en navegador',
    paragraphs: [
      'Esta propuesta de diseño prescinde de cookies publicitarias, perfiles comerciales y rastreadores de terceros.',
      'Únicamente utiliza almacenamiento de sesión estándar (sessionStorage) para recordar si ya has visualizado la secuencia de bienvenida de entrada y evitar repetirla al navegar entre páginas.',
      'El navegador permite borrar o bloquear en cualquier momento el almacenamiento local desde su configuración de privacidad.',
    ],
  },
  accesibilidad: {
    title: 'Declaración de Accesibilidad',
    updated: 'Compromiso de contraste AA y teclado',
    paragraphs: [
      'Esta propuesta está estructurada siguiendo criterios de contraste WCAG AA, tamaños táctiles cómodos en móvil, etiquetas ARIA descriptivas y compatibilidad completa con navegación mediante teclado (Tab, Enter y Escape en modales y visor).',
      'Asimismo respeta la preferencia del sistema prefers-reduced-motion desactivando transiciones amplias, carruseles automáticos y animaciones de desplazamiento para mayor comodidad visual.',
    ],
  },
  'proteccion-de-datos': {
    title: 'Protección de Datos',
    updated: 'Información transparente al usuario',
    paragraphs: [
      `Los datos de contacto proporcionados voluntariamente a través del canal directo de WhatsApp o teléfono (${SOLESLUZ_CONTACT.phoneIntl}) se utilizarían exclusivamente para elaborar el estudio energético o presupuesto solicitado.`,
      'En esta maqueta de propuesta de diseño no existe tratamiento automatizado ni cesión a terceros.',
    ],
  },
};

export function LegalPage({ onNavigateRoute }: LegalPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const key = (slug && slug in LEGAL_COPY ? slug : 'aviso-legal') as LegalSlug;
  const content = LEGAL_COPY[key];

  return (
    <div className="bg-[#FFF8EC] pt-[120px] sm:pt-[132px] pb-24 min-h-[75vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => {
            solarSound.playTap();
            onNavigateRoute('/');
          }}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF6900] hover:text-[#111111] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al inicio</span>
        </button>

        <div className="mt-6 rounded-3xl bg-white border border-stone-200 p-7 sm:p-10 shadow-sm space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C5C5C]">
            {content.updated}
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl uppercase text-[#111111]">
            {content.title}
          </h1>
          <div className="space-y-4 text-sm sm:text-base text-[#5C5C5C] leading-relaxed">
            {content.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
