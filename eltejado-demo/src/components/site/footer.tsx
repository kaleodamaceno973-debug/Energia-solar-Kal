import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { SiteContent } from "@/lib/site-content-defaults";

export function Footer({
  contact,
  categories,
}: {
  contact: SiteContent["contact"];
  categories: { slug: string; name: string }[];
}) {
  return (
    <footer className="relative overflow-hidden bg-noche text-white">
      {/* Línea del horizonte: el sol se pone en el pie de página */}
      <svg aria-hidden className="pointer-events-none absolute -top-px left-0 w-full" viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path d="M0 0h1440v20C1080 80 360 80 0 20z" className="fill-papel" />
      </svg>
      <div aria-hidden className="pointer-events-none absolute top-0 left-1/2 h-64 w-[48rem] -translate-x-1/2 rounded-full bg-sol/25 blur-3xl" />
      <div className="container-x relative grid gap-12 pt-28 pb-12 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Image src="/brand/logo-full.jpg" alt="El Tejado Solar, creamos la energía verde" width={180} height={180} className="rounded-3xl" />
          <p className="mt-5 max-w-xs text-white/70">Tienda solar online y empresa instaladora. Te ayudamos a elegir, dimensionar, comprar e instalar.</p>
        </div>
        <nav aria-label="Tienda">
          <h2 className="font-display text-lg font-bold">Tienda</h2>
          <ul className="mt-4 space-y-2.5 text-white/70">
            {categories.slice(0, 8).map((c) => (
              <li key={c.slug}>
                <Link href={`/tienda?cat=${c.slug}`} className="hover:text-sol-claro">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Información">
          <h2 className="font-display text-lg font-bold">Información</h2>
          <ul className="mt-4 space-y-2.5 text-white/70">
            <li><Link href="/instalacion" className="hover:text-sol-claro">Instalación y tarifas</Link></li>
            <li><Link href="/sobre-nosotros" className="hover:text-sol-claro">Quiénes somos</Link></li>
            <li><Link href="/contacto" className="hover:text-sol-claro">Contacto</Link></li>
            <li><Link href="/terminos" className="hover:text-sol-claro">Condiciones de compra</Link></li>
            <li><Link href="/privacidad" className="hover:text-sol-claro">Política de privacidad</Link></li>
            <li><Link href="/cookies" className="hover:text-sol-claro">Política de cookies</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-lg font-bold">Hablemos</h2>
          <ul className="mt-4 space-y-3 text-white/80">
            <li>
              <a href={`tel:+34${contact.phone.replace(/\D/g, "")}`} className="flex items-center gap-3 hover:text-sol-claro">
                <Phone className="size-4 text-sol" aria-hidden /> {contact.phone}
              </a>
            </li>
            <li>
              <a href={`tel:+34${contact.phone2.replace(/\D/g, "")}`} className="flex items-center gap-3 hover:text-sol-claro">
                <Phone className="size-4 text-sol" aria-hidden /> {contact.phone2}
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-sol-claro">
                <MessageCircle className="size-4 text-hoja-claro" aria-hidden /> WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className="flex items-center gap-3 break-all hover:text-sol-claro">
                <Mail className="size-4 text-sol" aria-hidden /> {contact.email}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-1 size-4 shrink-0 text-sol" aria-hidden />
              <span>
                {contact.address}
                <br />
                <span className="text-white/55">{contact.hours}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-x relative flex flex-col gap-2 border-t border-white/10 py-6 text-sm text-white/50 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} El Tejado Solar · José Luis Serrano Segura · NIF 48344453V</p>
        <p>Precios con IVA incluido · Pago seguro</p>
      </div>
    </footer>
  );
}
