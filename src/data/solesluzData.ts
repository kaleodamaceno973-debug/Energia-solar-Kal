export interface WebPAsset {
  src640: string;
  src1280: string;
}

const glob640 = import.meta.glob<string>('../assets/solesluz/obra-*-640w.webp', {
  eager: true,
  import: 'default',
});
const glob1280 = import.meta.glob<string>('../assets/solesluz/obra-*-1280w.webp', {
  eager: true,
  import: 'default',
});

export function getObraAsset(num: number): WebPAsset {
  const key = String(num).padStart(2, '0');
  const k640 = `../assets/solesluz/obra-${key}-640w.webp`;
  const k1280 = `../assets/solesluz/obra-${key}-1280w.webp`;
  return {
    src640: glob640[k640] || '',
    src1280: glob1280[k1280] || glob640[k640] || '',
  };
}

export const SOLESLUZ_CONTACT = {
  brand: 'Solesluz Soluciones Solares SL',
  shortBrand: 'Solesluz',
  phoneDisplay: '644 052 704',
  phoneIntl: '+34 644 052 704',
  phoneTel: '+34644052704',
  whatsappNumber: '34644052704',
  email: 'info@solesluz.com',
  address: 'Polígono Campollano, 4ª Avenida, 81, 02007 Albacete',
  mapEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=-1.908%2C38.998%2C-1.874%2C39.020&layer=mapnik&marker=39.0091%2C-1.8911',
  mapLinkUrl:
    'https://www.openstreetmap.org/?mlat=39.0091&mlon=-1.8911#map=16/39.0091/-1.8911',
};

export function buildSolesluzWhatsApp(text: string): string {
  return `https://wa.me/${SOLESLUZ_CONTACT.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export const HERO_SLIDES = [
  {
    id: 'tejado-teja',
    label: '01 · Tejado de teja al sol · Vivienda unifamiliar',
    asset: getObraAsset(10),
    alt: 'Instalación real de placas solares sobre tejado de teja al sol por Solesluz en Albacete',
  },
  {
    id: 'nave-industrial',
    label: '02 · Nave industrial · Cubierta metálica de alta potencia',
    asset: getObraAsset(20),
    alt: 'Instalación solar real sobre cubierta de chapa de gran nave industrial',
  },
  {
    id: 'pergola-finca',
    label: '03 · Pérgola solar en finca · Sombra y generación propia',
    asset: getObraAsset(31),
    alt: 'Pérgola y marquesina solar fotovoltaica real instalada en finca rural',
  },
  {
    id: 'cubierta-plana',
    label: '04 · Cubierta plana lastrada · Azotea optimizada',
    asset: getObraAsset(7),
    alt: 'Placas solares reales sobre cubierta plana de grava con estructura inclinada',
  },
];

export const MARQUEE_ITEMS = [
  'Placas solares',
  'Acumuladores',
  'Puntos de carga VE',
  'Aerotermia',
  'Asesoría energética',
  'Optimización de factura',
  'Mantenimiento',
  'Instalaciones eléctricas',
];

export interface SolesluzService {
  id: string;
  title: string;
  summary: string;
  detail: string;
  asset: WebPAsset;
  alt: string;
  iconKey:
    | 'file-bar-chart'
    | 'sun'
    | 'battery-charging'
    | 'wind'
    | 'plug-zap'
    | 'gauge'
    | 'wrench';
  note?: string;
}

export const SOLESLUZ_SERVICES: SolesluzService[] = [
  {
    id: 'asesoria',
    title: 'Asesoría energética',
    summary:
      'Optimización de potencias, contratos y compra de energía (luz y gas). Detectamos ineficiencias y proponemos un plan personalizado.',
    detail:
      'Auditamos tus facturas históricas, curvas de carga y penalizaciones por reactiva o excesos de potencia para renegociar tarifas de electricidad y gas y planificar la transición fotovoltaica más rentable.',
    asset: getObraAsset(25),
    alt: 'Sala técnica con cuadros de medida e inversores supervisada en asesoría energética Solesluz',
    iconKey: 'file-bar-chart',
  },
  {
    id: 'placas',
    title: 'Instalación de placas solares',
    summary:
      'Proyectos a medida para particulares, empresas y explotaciones agrícolas: diseño, instalación, legalización y monitorización.',
    detail:
      'Ejecución llave en mano sobre tejado de teja, cubierta plana de grava, chapa industrial o pérgola. Nos encargamos de ingeniería, montaje certificado, tramitación ante Industria y compensación de excedentes.',
    asset: getObraAsset(14),
    alt: 'Campo de placas solares fotovoltaicas sobre tejado de teja roja instalado por Solesluz',
    iconKey: 'sun',
  },
  {
    id: 'acumuladores',
    title: 'Acumuladores y baterías',
    summary:
      'Guarda tus excedentes y consume tu propia energía de noche.',
    detail:
      'Baterías modulares de litio integradas con inversor híbrido para elevar tu autoconsumo por encima del 80 %, disponer de respaldo ante cortes y reducir al mínimo la dependencia de la red.',
    asset: getObraAsset(35),
    alt: 'Inversor híbrido junto a doble torre de acumuladores solares instalados en vivienda',
    iconKey: 'battery-charging',
  },
  {
    id: 'aerotermia',
    title: 'Aerotermia',
    summary:
      'Climatización y agua caliente aprovechando la energía del aire; reduce el consumo eléctrico hasta un 70 %.',
    detail:
      'Integramos bombas de calor aire-agua de alta eficiencia para calefacción, refrigeración y agua caliente sanitaria, multiplicando su rendimiento cuando se alimentan directamente de tus placas solares.',
    asset: getObraAsset(13),
    alt: 'Vivienda eficiente equipada con energía solar preparada para climatización por aerotermia',
    iconKey: 'wind',
    note: 'Foto de obra solar residencial preparada para integración con aerotermia.',
  },
  {
    id: 'carga-ve',
    title: 'Puntos de carga para vehículos eléctricos',
    summary:
      'En viviendas, garajes comunitarios, naves y empresas; asesoramiento, instalación y configuración.',
    detail:
      'Cargadores monofásicos y trifásicos con balanceo dinámico de potencia y modo solar excedentario para cargar el coche con la energía del sol sin disparar el término de potencia.',
    asset: getObraAsset(32),
    alt: 'Marquesina fotovoltaica real en finca preparada como estación de carga solar para vehículos eléctricos',
    iconKey: 'plug-zap',
  },
  {
    id: 'optimizacion',
    title: 'Optimización de instalaciones eléctricas',
    summary:
      'Ajuste de potencias, sustitución de equipos obsoletos, corrección de desequilibrios y reparto de cargas.',
    detail:
      'Modernizamos cuadros eléctricos, protecciones AC/DC, baterías de condensadores y aparamenta industrial para eliminar pérdidas técnicas y mejorar la seguridad y continuidad de suministro.',
    asset: getObraAsset(30),
    alt: 'Cuadro eléctrico de protecciones e inversor Huawei instalado por Solesluz',
    iconKey: 'gauge',
  },
  {
    id: 'mantenimiento',
    title: 'Mantenimiento y postventa',
    summary:
      'Acompañamiento continuo para asegurar el máximo rendimiento y ahorro.',
    detail:
      'Revisiones preventivas anuales, limpieza de módulos, termografía, actualización de inversores, lectura continua de monitorización y respuesta rápida ante cualquier aviso.',
    asset: getObraAsset(34),
    alt: 'Técnico de Solesluz revisando y ajustando módulos solares durante labores de montaje y mantenimiento',
    iconKey: 'wrench',
  },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Estudio de tu consumo y tu factura',
    desc: 'Analizamos tus curvas horarias, potencia contratada y cubierta disponible en Albacete o cualquier punto de España.',
  },
  {
    num: '02',
    title: 'Propuesta personalizada y presupuesto',
    desc: 'Sin soluciones estándar: te entregamos un plan técnico claro con producción estimada, amortización y estudio eléctrico.',
  },
  {
    num: '03',
    title: 'Instalación y legalización',
    desc: 'Nuestro equipo monta tu instalación con máxima pulcritud y gestiona por ti permisos, boletín y compensación de excedentes.',
  },
  {
    num: '04',
    title: 'Monitorización y seguimiento continuo',
    desc: 'Vigilamos la producción desde el primer día y nos adelantamos a variaciones del mercado para que sigas ahorrando.',
  },
];

export type GalleryCategory =
  | 'todas'
  | 'viviendas'
  | 'naves'
  | 'fincas'
  | 'equipos';

export interface GalleryPhoto {
  id: number;
  title: string;
  category: Exclude<GalleryCategory, 'todas'>;
  categoryLabel: string;
  location: string;
  asset: WebPAsset;
  alt: string;
  bentoSpan: string;
}

const PHOTO_META: Array<{
  id: number;
  title: string;
  category: Exclude<GalleryCategory, 'todas'>;
  location: string;
  bentoSpan: string;
}> = [
  { id: 1, title: 'Azotea plana lastrada en edificio residencial', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-6' },
  { id: 2, title: 'Chalet unifamiliar a cuatro aguas con módulos negros', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-6' },
  { id: 3, title: 'Cubierta de teja roja con doble orientación solar', category: 'viviendas', location: 'Castilla-La Mancha', bentoSpan: 'md:col-span-4' },
  { id: 4, title: 'Vivienda entre pinares con autoconsumo integrado', category: 'viviendas', location: 'La Mancha', bentoSpan: 'md:col-span-4' },
  { id: 5, title: 'Cubierta de grava con hileras solares orientadas', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-4' },
  { id: 6, title: 'Azotea urbana con configuración este-oeste', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-4' },
  { id: 7, title: 'Gran cubierta plana residencial de alto rendimiento', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-8' },
  { id: 8, title: 'Soportes lastrados de hormigón sobre cubierta plana', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-4' },
  { id: 9, title: 'Detalle de anclaje lastrado sin perforar tela asfáltica', category: 'viviendas', location: 'Castilla-La Mancha', bentoSpan: 'md:col-span-4' },
  { id: 10, title: 'Tejado de teja al sol en vivienda familiar', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-4' },
  { id: 11, title: 'Campo solar sobre teja tradicional con vista panorámica', category: 'viviendas', location: 'Provincia de Albacete', bentoSpan: 'md:col-span-4' },
  { id: 12, title: 'Autoconsumo en faldón continuo de vivienda', category: 'viviendas', location: 'La Roda', bentoSpan: 'md:col-span-4' },
  { id: 13, title: 'Chalet con jardín y placas monocristalinas coplanares', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-4' },
  { id: 14, title: 'Módulos full black integrados sobre teja curva', category: 'viviendas', location: 'Hellín', bentoSpan: 'md:col-span-6' },
  { id: 15, title: 'Vivienda en casco urbano con optimización fotovoltaica', category: 'viviendas', location: 'Almansa', bentoSpan: 'md:col-span-6' },
  { id: 16, title: 'Fila coplanar continua sobre cubierta inclinada', category: 'viviendas', location: 'Villarrobledo', bentoSpan: 'md:col-span-4' },
  { id: 17, title: 'Doble vertiente residencial con placas solares', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-4' },
  { id: 18, title: 'Instalación sobre tejado en entorno rural', category: 'viviendas', location: 'Sierra de Albacete', bentoSpan: 'md:col-span-4' },
  { id: 19, title: 'Cubierta residencial conectada con compensación de excedentes', category: 'viviendas', location: 'Chinchilla', bentoSpan: 'md:col-span-4' },
  { id: 20, title: 'Gran nave industrial sobre cubierta metálica de chapa', category: 'naves', location: 'Polígono Campollano', bentoSpan: 'md:col-span-8' },
  { id: 21, title: 'Cubierta industrial de gran superficie con filas paralelas', category: 'naves', location: 'Polígono Industrial · Albacete', bentoSpan: 'md:col-span-6' },
  { id: 22, title: 'Nave logística con campo fotovoltaico coplanar', category: 'naves', location: 'Corredor de Levante', bentoSpan: 'md:col-span-6' },
  { id: 23, title: 'Planta industrial de autoconsumo sin excedentes', category: 'naves', location: 'Albacete', bentoSpan: 'md:col-span-4' },
  { id: 24, title: 'Complejo empresarial con generación fotovoltaica distribuida', category: 'naves', location: 'España', bentoSpan: 'md:col-span-4' },
  { id: 25, title: 'Sala técnica con inversores trifásicos y cuadros de mando', category: 'equipos', location: 'Planta industrial', bentoSpan: 'md:col-span-4' },
  { id: 26, title: 'Nave agroindustrial de cubierta verde con placas solares', category: 'naves', location: 'La Mancha', bentoSpan: 'md:col-span-6' },
  { id: 27, title: 'Nave industrial al atardecer con campo solar en producción', category: 'naves', location: 'Albacete', bentoSpan: 'md:col-span-6' },
  { id: 28, title: 'Remate limpio en alero de teja y fachada cálida', category: 'viviendas', location: 'Albacete', bentoSpan: 'md:col-span-4' },
  { id: 29, title: 'Placas solares sobre teja al atardecer dorado', category: 'viviendas', location: 'Castilla-La Mancha', bentoSpan: 'md:col-span-4' },
  { id: 30, title: 'Inversor Huawei híbrido y cuadro de protecciones AC/DC', category: 'equipos', location: 'Instalación interior', bentoSpan: 'md:col-span-4' },
  { id: 31, title: 'Pérgola solar de gran luz instalada en finca rural', category: 'fincas', location: 'Finca en Albacete', bentoSpan: 'md:col-span-6' },
  { id: 32, title: 'Estructura metálica de marquesina solar para vehículos', category: 'fincas', location: 'Finca privada', bentoSpan: 'md:col-span-6' },
  { id: 33, title: 'Pérgola solar entre arboleda con sombra y generación limpia', category: 'fincas', location: 'Entorno natural', bentoSpan: 'md:col-span-4' },
  { id: 34, title: 'Técnico ajustando módulos en montaje en altura', category: 'fincas', location: 'Equipo Solesluz', bentoSpan: 'md:col-span-4' },
  { id: 35, title: 'Inversor híbrido Huawei con doble torre de baterías solares', category: 'equipos', location: 'Sistema aislado / híbrido', bentoSpan: 'md:col-span-4' },
];

const CATEGORY_LABELS: Record<Exclude<GalleryCategory, 'todas'>, string> = {
  viviendas: 'Viviendas',
  naves: 'Naves e industria',
  fincas: 'Fincas y pérgolas',
  equipos: 'Equipos e inversores',
};

export const GALLERY_PHOTOS: GalleryPhoto[] = PHOTO_META.map((item) => ({
  id: item.id,
  title: item.title,
  category: item.category,
  categoryLabel: CATEGORY_LABELS[item.category],
  location: item.location,
  asset: getObraAsset(item.id),
  alt: `${item.title} · Obra real ${String(item.id).padStart(2, '0')} de Solesluz Soluciones Solares SL en ${item.location}`,
  bentoSpan: item.bentoSpan,
}));

export const GALLERY_FILTERS: { id: GalleryCategory; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'viviendas', label: 'Viviendas' },
  { id: 'naves', label: 'Naves e industria' },
  { id: 'fincas', label: 'Fincas y pérgolas' },
  { id: 'equipos', label: 'Equipos e inversores' },
];

export const CLIENT_REVIEWS = [
  {
    name: 'Carlos M. (ejemplo)',
    role: 'Gerente · Taller mecánico en Polígono Campollano',
    initials: 'CM',
    quote:
      'Revisaron primero la potencia contratada y después montaron 22 kWp en la cubierta de chapa en solo cuatro días. El recibo bajó más de la mitad desde el primer mes.',
    savings: 'Ahorro ejemplo · -58 % factura nave',
  },
  {
    name: 'María Jesús R. (ejemplo)',
    role: 'Propietaria · Vivienda unifamiliar en Albacete',
    initials: 'MR',
    quote:
      'Nos explicaron todo sin tecnicismos, dejaron los cables ocultos por completo en el tejado de teja y gestionaron los excedentes y el cargador del coche.',
    savings: 'Ahorro ejemplo · -64 % luz + VE',
  },
  {
    name: 'Antonio F. (ejemplo)',
    role: 'Explotación agroindustrial en La Mancha',
    initials: 'AF',
    quote:
      'La pérgola solar nos da sombra para la maquinaria y electricidad limpia todo el año. Seguimiento continuo y trato directo cada vez que les llamamos.',
    savings: 'Ahorro ejemplo · Autonomía diurna 100 %',
  },
  {
    name: 'Elena G. (ejemplo)',
    role: 'Directora de operaciones · Nave logística',
    initials: 'EG',
    quote:
      'Más allá de las placas, ajustaron nuestras baterías de condensadores y la tarifa de energía eléctrica y gas. Una asesoría real pensada para la empresa.',
    savings: 'Ahorro ejemplo · Optimización integral',
  },
];

export const EMPRESAS_BLOCKS = [
  {
    id: 'asesoria-pyme',
    eyebrow: '01 · Asesoría energética B2B',
    title: 'Auditoría de potencia, luz y gas para optimizar cada euro',
    desc: 'Estudiamos tus curvas horarias de cuarto de hora, eliminamos recargos por energía reactiva y negociamos contratos eléctricos y de gas sin costes ocultos antes de dimensionar tu planta solar.',
    bullets: [
      'Análisis de maxímetros y optimización de periodos tarifarios (3.0TD y 6.1TD)',
      'Seguimiento continuo ante fluctuaciones de mercado OMIE',
      'Informes periódicos de ahorro para dirección financiera',
    ],
    asset: getObraAsset(25),
    alt: 'Sala técnica con inversores trifásicos e instrumentación de medida en industria',
  },
  {
    id: 'placas-nave',
    eyebrow: '02 · Autoconsumo industrial',
    title: 'Placas solares en naves y cubiertas metálicas de alta potencia',
    desc: 'Montaje coplanar e inclinado sobre chapa grecada, panel sándwich o cubierta plana lastrada aprovechando las horas punta de producción laboral para maximizar la rentabilidad.',
    bullets: [
      'Cero interrupción de la actividad productiva durante el montaje',
      'Legalización completa ante Industria y monitorización por strings',
      'Amortización acelerada entre 3 y 5 años en industria',
    ],
    asset: getObraAsset(20),
    alt: 'Planta solar industrial ejecutada por Solesluz sobre gran cubierta de chapa',
  },
  {
    id: 'aerotermia-empresa',
    eyebrow: '03 · Climatización industrial eficiente',
    title: 'Aerotermia para oficinas, naves y edificios terciarios',
    desc: 'Sustituimos calderas térmicas obsoletas por bombas de calor industriales combinadas con fotovoltaica para climatizar vestuarios, oficinas y procesos térmicos ligeros con hasta un 70 % menos de consumo.',
    bullets: [
      'Integración directa con excedentes solares diurnos',
      'Reducción drástica de consumo en gasóleo y gas natural',
      'Confort térmico estable todo el año para tu equipo',
    ],
    asset: getObraAsset(26),
    alt: 'Nave agroindustrial equipada con placas solares y preparada para climatización eficiente',
    note: 'Imagen real de nave equipada por Solesluz.',
  },
  {
    id: 'optimizacion-electrica',
    eyebrow: '04 · Ingeniería eléctrica',
    title: 'Optimización de instalaciones y reparto de cargas',
    desc: 'Renovamos cuadros generales, corregimos desequilibrios entre fases, instalamos baterías de condensadores y adecuamos la instalación a normativa vigente sin cortes imprevistos.',
    bullets: [
      'Corrección de coseno de phi y eliminación de penalización por reactiva',
      'Cuadros de protección AC/DC certificados y equilibrado de líneas',
      'Revisión termográfica de puntos calientes en baja tensión',
    ],
    asset: getObraAsset(30),
    alt: 'Cuadro de protecciones eléctricas e inversor profesional instalado en obra real',
  },
  {
    id: 'puntos-carga-empresa',
    eyebrow: '05 · Movilidad eléctrica corporativa',
    title: 'Puntos de carga para flotas, aparcamientos y clientes',
    desc: 'Marquesinas solares y postes de recarga rápida o semirrápida con gestión inteligente de potencia para furgonetas comerciales, empleados y visitantes.',
    bullets: [
      'Balanceo dinámico para no superar la potencia contratada de la nave',
      'Posibilidad de marquesina solar generadora con sombra protectora',
      'Control de accesos por tarjeta RFID o aplicación móvil',
    ],
    asset: getObraAsset(32),
    alt: 'Marquesina solar estructural ejecutada por Solesluz preparada para carga de flotas',
  },
];

export const PARTICULARES_BLOCKS = [
  {
    id: 'optimizacion-hogar',
    eyebrow: '01 · Optimización del recibo eléctrico',
    title: 'Optimización de la factura energética de tu vivienda',
    desc: 'Revisamos sin coste tu potencia contratada y tarifa actual para que no pagues de más por tramos horarios ni servicios añadidos innecesarios.',
    bullets: [
      'Ajuste fino de potencia punta y valle tras analizar tus picos reales',
      'Revisión transparente de comercializadora y compensación de excedentes',
      'Estudio personalizado según hábitos reales de consumo en casa',
    ],
    asset: getObraAsset(1),
    alt: 'Instalación residencial sobre azotea de vivienda ejecutada por Solesluz',
  },
  {
    id: 'carga-hogar',
    eyebrow: '02 · Movilidad eléctrica en casa',
    title: 'Puntos de carga en vivienda y garajes comunitarios',
    desc: 'Instalación homologada con derivación individual o vinculada a tus placas solares para cargar tu vehículo aprovechando los excedentes del mediodía.',
    bullets: [
      'Protección contra sobretensiones y diferencial dedicado según ITC-BT-52',
      'Modulación automática para evitar disparos del ICP al cocinar',
      'Configuración completa en tu móvil para programar horarios valle o modo solar',
    ],
    asset: getObraAsset(31),
    alt: 'Pérgola solar en parcela privada apta para estacionamiento y carga de vehículo eléctrico',
  },
  {
    id: 'aerotermia-hogar',
    eyebrow: '03 · Confort todo el año',
    title: 'Aerotermia combinada con tu instalación fotovoltaica',
    desc: 'Suelo radiante, fancoils o radiadores de baja temperatura y agua caliente sanitaria usando hasta un 70 % de energía renovable procedente del aire y de tu tejado.',
    bullets: [
      'Sustituye gasóleo o gas propano por energía eléctrica limpia',
      'Aprovecha la producción solar gratuita durante las horas centrales del día',
      'Mantenimiento mínimo y gran silencio de funcionamiento',
    ],
    asset: getObraAsset(13),
    alt: 'Chalet residencial con placas solares preparadas para alimentar aerotermia',
    note: 'Imagen real de chalet con cubierta solar ejecutada por Solesluz.',
  },
  {
    id: 'placas-hogar',
    eyebrow: '04 · Tu propio sol en casa',
    title: 'Placas solares en tejado de teja, azotea o pérgola',
    desc: 'Con la energía solar puedes reducir tu factura eléctrica entre un 40 % y un 70 %, además de revalorizar tu propiedad desde el primer día.',
    bullets: [
      'Fijación impermeable segura sobre teja árabe, pizarra o cubierta plana de grava',
      'Integración estética cuidada con cableado oculto y baterías opcionales',
      'Legalización completa, puesta en marcha y seguimiento desde el móvil',
    ],
    asset: getObraAsset(14),
    alt: 'Tejado de teja con paneles solares monocristalinos negros instalados por Solesluz',
  },
];

export const PROVINCES = [
  'Albacete',
  'Alicante',
  'Ciudad Real',
  'Cuenca',
  'Madrid',
  'Murcia',
  'Valencia',
  'Toledo',
  'Otras provincias de España',
];

export type LegalSlug =
  | 'aviso-legal'
  | 'privacidad'
  | 'cookies'
  | 'accesibilidad'
  | 'proteccion-de-datos';
