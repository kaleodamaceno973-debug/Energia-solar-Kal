import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const bricolage = localFont({
  src: "../fonts/bricolage.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});

const instrument = localFont({
  src: "../fonts/instrument.woff2",
  variable: "--font-instrument",
  weight: "400 700",
  display: "swap",
});

// Propuesta de rediseño: no indexar hasta que el cliente la apruebe.
const isConcept = process.env.NEXT_PUBLIC_CONCEPT_MODE !== "false";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "El Tejado Solar · Tienda solar y empresa instaladora en Alicante",
    template: "%s · El Tejado Solar",
  },
  description:
    "Paneles solares, inversores, baterías de litio y kits de autoconsumo con precios con IVA incluido. Te ayudamos a elegir, comprar e instalar.",
  applicationName: "El Tejado Solar",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "El Tejado Solar",
    images: [{ url: "/brand/banner.jpg", width: 1920, height: 660, alt: "El Tejado Solar" }],
  },
  robots: isConcept ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#071634",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${bricolage.variable} ${instrument.variable}`}>
      <body>
        {children}
        <Toaster position="bottom-center" richColors closeButton />
      </body>
    </html>
  );
}
