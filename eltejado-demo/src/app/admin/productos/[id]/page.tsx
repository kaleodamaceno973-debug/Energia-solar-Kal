import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/require-admin";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Editar producto" };

const euros = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2));

export default async function EditarProducto({ params }: PageProps<"/admin/productos/[id]">) {
  const { id: raw } = await params;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const { db } = await requireAdmin();
  const [{ data: p }, { data: categories }] = await Promise.all([db.from("products").select("*").eq("id", id).maybeSingle(), db.from("categories").select("id, name").order("sort_order")]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/productos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-panel hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Productos
      </Link>
      <h1 className="mt-3 mb-8 line-clamp-2 font-display text-2xl font-bold sm:text-3xl">{p.name}</h1>
      <ProductForm
        id={p.id}
        categories={categories ?? []}
        initial={{
          name: p.name,
          slug: p.slug,
          sku: p.sku ?? "",
          brand: p.brand ?? "",
          categoryId: p.category_id ? String(p.category_id) : "",
          price: euros(p.price_cents),
          regularPrice: euros(p.regular_price_cents),
          stockStatus: (["in_stock", "backorder", "out_of_stock"].includes(p.stock_status) ? p.stock_status : "in_stock") as "in_stock",
          shortDescription: p.short_description ?? "",
          description: p.description ?? "",
          images: p.images,
          active: p.active,
          featured: p.featured,
        }}
      />
    </>
  );
}
