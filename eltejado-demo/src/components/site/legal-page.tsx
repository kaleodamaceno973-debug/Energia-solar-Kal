import { PageHero } from "@/components/site/page-hero";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero title={title} lead={`Última actualización: ${updated}`} crumbs={[{ label: title }]} />
      <div className="container-x py-12 sm:py-16">
        <p className="mb-10 max-w-[68ch] rounded-2xl bg-sol/12 px-5 py-4 text-[0.9375rem] ring-1 ring-sol/40">
          Texto base de la propuesta de rediseño. Antes de publicar, El Tejado Solar debe revisarlo con su asesoría y completar los datos identificativos.
        </p>
        <div className="legal max-w-[68ch] text-[1.0625rem] leading-relaxed">{children}</div>
      </div>
    </>
  );
}
