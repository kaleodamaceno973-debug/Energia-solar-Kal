import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  SOLESLUZ_CONTACT,
  buildSolesluzWhatsApp,
} from '../data/solesluzData';
import { solarSound } from '../lib/sound';

interface ContactoPageProps {
  prefillMessage: string;
  onNavigateRoute: (to: string) => void;
}

export function ContactoPage({
  prefillMessage,
  onNavigateRoute,
}: ContactoPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [clientType, setClientType] = useState('Empresa / pyme');
  const [message, setMessage] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [waReadyUrl, setWaReadyUrl] = useState('');

  useEffect(() => {
    if (prefillMessage) {
      setMessage(prefillMessage);
      setWaReadyUrl('');
    }
  }, [prefillMessage]);

  const validatePhone = phone.replace(/\s+/g, '').length >= 9;
  const validateEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Por favor, introduce tu nombre completo.');
      return;
    }
    if (!validatePhone) {
      setError('Introduce un número de teléfono válido (mínimo 9 dígitos).');
      return;
    }
    if (!validateEmail) {
      setError('Introduce un correo electrónico válido.');
      return;
    }
    if (!accepted) {
      setError('Debes aceptar el Aviso Legal y la Política de Privacidad.');
      return;
    }

    solarSound.playSuccess();
    const msg = [
      `Hola Solesluz, soy ${name.trim()}.`,
      `Teléfono: ${phone.trim()}`,
      `Email: ${email.trim()}`,
      `Tipo de cliente: ${clientType}`,
      message.trim() ? `Consulta: ${message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setWaReadyUrl(buildSolesluzWhatsApp(msg));
  };

  return (
    <div className="bg-[#FFF8EC] pt-[108px] sm:pt-[118px] pb-24">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6900]">
            Albacete y servicio en toda España
          </p>
          <div className="mt-2 overflow-hidden">
            <h1 className="reveal-title-line font-display font-extrabold text-3xl sm:text-5xl uppercase text-[#111111]">
              ¡Llámanos ahora o pide tu estudio gratuito!
            </h1>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Datos directos + mapa Albacete */}
          <div className="lg:col-span-5 space-y-4">
            <a
              href={`tel:${SOLESLUZ_CONTACT.phoneTel}`}
              onClick={() => solarSound.playTap()}
              className="flex items-center gap-4 rounded-2xl bg-white border border-stone-200 p-5 hover:border-[#F9A210] transition-colors shadow-sm"
            >
              <div className="w-12 h-12 rounded-2xl solesluz-gradient text-[#111111] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C5C5C]">
                  ¡Llámanos ahora!
                </p>
                <p className="font-display font-extrabold text-xl text-[#111111] tabular-nums">
                  {SOLESLUZ_CONTACT.phoneIntl}
                </p>
              </div>
            </a>

            <a
              href={`mailto:${SOLESLUZ_CONTACT.email}`}
              className="flex items-center gap-4 rounded-2xl bg-white border border-stone-200 p-5 hover:border-[#F9A210] transition-colors shadow-sm"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#111111] text-[#F9A210] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C5C5C]">
                  Correo electrónico
                </p>
                <p className="font-bold text-base text-[#111111]">
                  {SOLESLUZ_CONTACT.email}
                </p>
              </div>
            </a>

            <div className="flex items-start gap-4 rounded-2xl bg-white border border-stone-200 p-5 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF8EC] border border-amber-200 text-[#FF6900] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5C5C5C]">
                  Oficinas centrales
                </p>
                <p className="text-sm font-semibold text-[#111111] mt-0.5">
                  {SOLESLUZ_CONTACT.address}
                </p>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden border border-stone-200 bg-white shadow-sm">
              <iframe
                title="Mapa de ubicación Solesluz Soluciones Solares SL en Polígono Campollano, Albacete"
                src={SOLESLUZ_CONTACT.mapEmbedUrl}
                className="w-full h-56 border-0"
                loading="lazy"
              />
              <div className="px-4 py-3 flex items-center justify-between text-xs text-[#5C5C5C]">
                <span>Polígono Campollano · Albacete</span>
                <a
                  href={SOLESLUZ_CONTACT.mapLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#FF6900] hover:underline"
                >
                  <span>Ampliar mapa</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Formulario con validación en vivo y éxito WhatsApp */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-10 shadow-xl">
              {waReadyUrl ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2
                    className="w-16 h-16 text-[#25D366] mx-auto animate-bounce"
                    aria-hidden="true"
                  />
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#111111]">
                    ¡Solicitud preparada con éxito!
                  </h2>
                  <p className="text-sm sm:text-base text-[#5C5C5C] max-w-md mx-auto">
                    Pulsa el botón verde para enviarnos tu consulta directamente por WhatsApp y recibir asesoramiento personalizado.
                  </p>

                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <a
                      href={waReadyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => solarSound.playTap()}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm px-6 py-4 shadow-lg"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Abrir WhatsApp con mi mensaje</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setWaReadyUrl('')}
                      className="rounded-2xl border border-stone-300 bg-[#FFF8EC] px-5 py-4 text-sm font-bold text-[#111111] cursor-pointer"
                    >
                      Editar datos
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="c-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5"
                      >
                        Nombre *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Tu nombre o empresa"
                        className="w-full rounded-xl border border-stone-300 bg-[#FFF8EC] px-4 py-3 text-sm text-[#111111] focus:border-[#F9A210] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="c-phone"
                        className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5"
                      >
                        Teléfono *
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="644 052 704"
                        className={`w-full rounded-xl border px-4 py-3 text-sm text-[#111111] bg-[#FFF8EC] focus:outline-none ${
                          phone.length > 0 && !validatePhone
                            ? 'border-red-400'
                            : 'border-stone-300 focus:border-[#F9A210]'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="c-email"
                        className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5"
                      >
                        Email *
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="correo@ejemplo.es"
                        className={`w-full rounded-xl border px-4 py-3 text-sm text-[#111111] bg-[#FFF8EC] focus:outline-none ${
                          email.length > 0 && !validateEmail
                            ? 'border-red-400'
                            : 'border-stone-300 focus:border-[#F9A210]'
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="c-type"
                        className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5"
                      >
                        Tipo de cliente
                      </label>
                      <select
                        id="c-type"
                        value={clientType}
                        onChange={(e) => setClientType(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-[#FFF8EC] px-4 py-3 text-sm text-[#111111] focus:border-[#F9A210] focus:outline-none"
                      >
                        <option value="Empresa / pyme">Empresa / pyme</option>
                        <option value="Vivienda particular">Vivienda particular</option>
                        <option value="Explotación agrícola / finca">
                          Explotación agrícola / finca
                        </option>
                        <option value="Comunidad de vecinos">Comunidad de vecinos</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="c-msg"
                      className="block text-xs font-bold uppercase tracking-wider text-[#111111] mb-1.5"
                    >
                      Mensaje
                    </label>
                    <textarea
                      id="c-msg"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Cuéntanos sobre tu consumo actual, tejado, nave, aerotermia o punto de carga..."
                      className="w-full rounded-xl border border-stone-300 bg-[#FFF8EC] px-4 py-3 text-sm text-[#111111] focus:border-[#F9A210] focus:outline-none"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#5C5C5C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(e) => setAccepted(e.target.checked)}
                      className="mt-0.5 accent-[#FF6900]"
                    />
                    <span>
                      He leído y acepto el{' '}
                      <button
                        type="button"
                        onClick={() => onNavigateRoute('/legal/aviso-legal')}
                        className="underline font-bold text-[#111111] cursor-pointer"
                      >
                        Aviso Legal
                      </button>{' '}
                      y la{' '}
                      <button
                        type="button"
                        onClick={() => onNavigateRoute('/legal/privacidad')}
                        className="underline font-bold text-[#111111] cursor-pointer"
                      >
                        Política de Privacidad
                      </button>
                      .
                    </span>
                  </label>

                  {error && (
                    <p role="alert" className="text-xs font-bold text-red-600">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn-sun-sheen w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F9A210] hover:bg-[#FF6900] text-[#111111] hover:text-white font-bold text-sm sm:text-base px-6 py-4 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Enviar solicitud por WhatsApp</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
