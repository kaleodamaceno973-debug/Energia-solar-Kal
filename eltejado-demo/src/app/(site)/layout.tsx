import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { CookieBanner } from "@/components/site/cookie-banner";
import { CartDrawerLazy } from "@/components/shop/cart-drawer-lazy";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { getCategories } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site-content";
import { getSession } from "@/lib/supabase/server";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [content, categories, session] = await Promise.all([getSiteContent(), getCategories(), getSession()]);
  const concept = process.env.NEXT_PUBLIC_CONCEPT_MODE !== "false";

  return (
    <>
      <a href="#contenido" className="sr-only z-[100] rounded-full bg-sol px-4 py-2 font-semibold text-noche focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Saltar al contenido
      </a>
      <SmoothScroll />
      <Header
        categories={categories.map((c) => ({ slug: c.slug, name: c.name, total: Number(c.total) }))}
        signedIn={!!session}
        isAdmin={session?.role === "admin"}
        announcement={content.announcement.visible ? content.announcement.text : null}
      />
      <main id="contenido">{children}</main>
      <Footer contact={content.contact} categories={categories} />
      <CartDrawerLazy />
      <CookieBanner />
      <WhatsAppButton phone={content.contact.whatsapp} />
      {concept ? (
        <p className="pointer-events-none fixed bottom-3 left-3 z-[50] hidden rounded-full bg-noche/85 px-3 py-1.5 text-xs text-white/80 ring-1 ring-white/15 backdrop-blur md:block">
          Propuesta de rediseño · pagos en modo prueba
        </p>
      ) : null}
    </>
  );
}
