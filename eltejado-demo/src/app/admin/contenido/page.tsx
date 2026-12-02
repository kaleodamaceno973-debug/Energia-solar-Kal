import { requireAdmin } from "@/lib/auth/require-admin";
import { getSiteContent } from "@/lib/site-content";
import { ContentEditor } from "@/components/admin/content-editor";

export const metadata = { title: "Textos y banners" };
export const dynamic = "force-dynamic";

export default async function ContenidoPage() {
  await requireAdmin();
  const content = await getSiteContent();
  return (
    <>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Textos y banners</h1>
      <p className="mt-2 mb-8 max-w-2xl text-tinta-2">Lo que guardes aquí se publica al momento en la web. Los precios y productos se editan en «Productos».</p>
      <ContentEditor content={content} />
    </>
  );
}
