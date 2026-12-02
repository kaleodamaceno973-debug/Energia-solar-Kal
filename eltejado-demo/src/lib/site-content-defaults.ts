// Textos y banners que el administrador puede editar desde /admin/contenido.
// Los valores de aquí son los iniciales; el seed los copia a la tabla site_content.

export type Testimonial = { name: string; text: string };
export type FaqItem = { q: string; a: string };

export type SiteContent = {
  announcement: { text: string; visible: boolean };
  hero: { title: string; subtitle: string; primaryCta: string; secondaryCta: string; image: string };
  story: { title: string; intro: string };
  stats: { reviews: number; products: number; brands: number; years: number };
  testimonials: Testimonial[];
  faq: FaqItem[];
  contact: { phone: string; phone2: string; whatsapp: string; email: string; address: string; hours: string };
  promoBanner: { title: string; text: string; cta: string; href: string; image: string; visible: boolean };
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  announcement: {
    text: "Portes gratis en inversores y baterías desde 1.000 €. Cambios y devoluciones hasta 14 días.",
    visible: true,
  },
  hero: {
    title: "El futuro energético empieza en tu tejado",
    subtitle:
      "Tienda solar y empresa instaladora en Alicante. Te ayudamos a elegir, dimensionar, comprar, instalar y poner en marcha tu instalación.",
    primaryCta: "Ver kits solares",
    secondaryCta: "Pedir estudio gratuito",
    image: "/brand/hero-roof.jpg",
  },
  story: {
    title: "Del sol a tu enchufe",
    intro:
      "Una instalación solar son cuatro piezas que trabajan juntas. Baja para ver cómo se monta y cuánto cuesta cada una.",
  },
  stats: { reviews: 328, products: 1939, brands: 30, years: 10 },
  testimonials: [
    {
      name: "José Luis",
      text: "Vendedor 100% recomendable. Precios muy competitivos y atención y seguimiento amable y profesional hasta que nos llegó la batería al pueblo, dentro del plazo anunciado.",
    },
    {
      name: "Tony Davis",
      text: "Respondieron a cada una de mis preguntas en cuestión de minutos. El producto, el embalaje y el plazo de entrega fueron perfectos.",
    },
    { name: "Contestani", text: "Excelente trabajo, muy profesional y meticuloso en realizar la instalación." },
    { name: "Francisco Cerezo Soler", text: "Barato y rápido, no se puede pedir más." },
    { name: "ABS ABS", text: "Buen precio y servicio ultrarrápido." },
    { name: "Leo Donets", text: "Todo recibido. Muchas gracias. ¡Sois los mejores! Os recomendaré a todo el mundo." },
    { name: "Toni Martínez", text: "Todo muy bien, plazo de entrega correcto." },
    { name: "Inés Aranos", text: "¡Todo genial! 100% recomendable." },
  ],
  faq: [
    {
      q: "¿Los precios incluyen IVA?",
      a: "Sí. Todos los precios de la tienda incluyen el 21% de IVA. Si compras desde una zona sin IVA, te enviamos la factura con el precio neto.",
    },
    {
      q: "¿Cuánto cuesta el envío?",
      a: "Los inversores y las baterías viajan gratis a la península a partir de 1.000 €. Los paneles solares llevan un coste de envío propio por su tamaño. Para Canarias, Baleares y fuera de la península, consúltanos antes de pedir.",
    },
    {
      q: "¿También instaláis?",
      a: "Sí, somos empresa instaladora. Tenemos tarifas cerradas de instalación en tejado de teja o chapa, legalización, certificado energético y puesta en marcha con monitorización.",
    },
    {
      q: "¿Qué necesito para pedir un presupuesto de instalación?",
      a: "Tu última factura de la luz, la ubicación de la vivienda y fotos o vídeos del tejado, del lugar donde irán los equipos y del cuadro eléctrico. El estudio es gratuito y sin compromiso.",
    },
    {
      q: "¿Cómo puedo pagar?",
      a: "Con tarjeta bancaria de forma segura. Si lo prefieres, también aceptamos Bizum y transferencia bancaria inmediata.",
    },
    {
      q: "¿Puedo devolver un producto?",
      a: "Tienes 14 días naturales desde que lo recibes. Escríbenos antes de enviar nada y te indicamos la dirección y los pasos para la devolución.",
    },
  ],
  contact: {
    phone: "668 636 637",
    phone2: "965 055 969",
    whatsapp: "34668636637",
    email: "info@eltejadosolar.com",
    address: "Calle La Rosa 6, 03680 Aspe (Alicante)",
    hours: "Sin atención al público en el local. Visitamos a domicilio.",
  },
  promoBanner: {
    title: "Configura tu kit a medida",
    text: "Dinos qué quieres alimentar y te preparamos un kit con piezas compatibles entre sí, esquema de conexión incluido.",
    cta: "Hablar con un técnico",
    href: "/contacto",
    image: "/brand/banner.jpg",
    visible: true,
  },
};

export const SITE_CONTENT_KEYS = Object.keys(DEFAULT_SITE_CONTENT) as (keyof SiteContent)[];
