import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/require-admin";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Nuevo producto" };

export default async function NuevoProducto() {
  const { db } = await requireAdmin();
  const { data: categories } = await db.from("categories").select("id, name").order("sort_order");
  return (
    <>
      <Link href="/admin/productos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-panel hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Productos
      </Link>
      <h1 className="mt-3 mb-8 font-display text-3xl font-bold sm:text-4xl">Nuevo producto</h1>
      <ProductForm
        id={null}
        categories={categories ?? []}
        initial={{ name: "", slug: "", sku: "", brand: "", categoryId: "", price: "", regularPrice: "", stockStatus: "in_stock", shortDescription: "", description: "", images: [], active: true, featured: false }}
      />
    </>
  );
}
