import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/site/contact-form";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Habla con un técnico de El Tejado Solar por teléfono, WhatsApp o email. Asesoramiento gratuito.",
  alternates: { canonical: "/contacto" },
};

export default async function ContactoPage({ searchParams }: PageProps<"/contacto">) {
  const { motivo } = await searchParams;
  const { contact } = await getSiteContent();
  const initial = motivo === "estudio" ? "Quiero un estudio gratuito para mi instalación. " : "";
  const tel = (p: string) => `tel:+34${p.replace(/\D/g, "")}`;

  return (
    <>
      <PageHero title="Habla con quien lo instala" lead="Te respondemos en 24 h laborables. Por WhatsApp suele ser bastante antes." crumbs={[{ label: "Contacto" }]} />
      <div className="container-x grid gap-10 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <ContactForm initialMessage={initial} />
        <aside className="space-y-3">
          <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-[1.5rem] bg-hoja-texto p-5 text-white transition hover:brightness-110">
            <MessageCircle className="size-7 shrink-0" aria-hidden />
            <span>
              <span className="block font-semibold">WhatsApp</span>
              <span className="text-white/85">{contact.phone}</span>
            </span>
          </a>
          {[contact.phone, contact.phone2].filter(Boolean).map((p) => (
            <a key={p} href={tel(p)} className="flex items-center gap-4 rounded-[1.5rem] bg-white p-5 ring-1 ring-linea hover:bg-dia">
              <Phone className="size-6 shrink-0 text-panel" aria-hidden />
              <span className="font-semibold tabular-nums">{p}</span>
            </a>
          ))}
          <a href={`mailto:${contact.email}`} className="flex items-center gap-4 rounded-[1.5rem] bg-white p-5 ring-1 ring-linea hover:bg-dia">
            <Mail className="size-6 shrink-0 text-panel" aria-hidden />
            <span className="font-semibold break-all">{contact.email}</span>
          </a>
          <div className="flex items-start gap-4 rounded-[1.5rem] bg-dia p-5">
            <MapPin className="mt-0.5 size-6 shrink-0 text-panel" aria-hidden />
            <span>
              {contact.address}
              <span className="mt-1 block text-sm text-tinta-2">{contact.hours}</span>
            </span>
          </div>
        </aside>
      </div>
    </>
  );
}
