"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ExternalLink, Loader2, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { deleteProduct, saveProduct } from "@/app/admin/productos/actions";
import { fieldErrors, productFormSchema } from "@/lib/validation";

export type ProductFormValues = {
  name: string;
  slug: string;
  sku: string;
  brand: string;
  categoryId: string;
  price: string;
  regularPrice: string;
  stockStatus: "in_stock" | "backorder" | "out_of_stock";
  shortDescription: string;
  description: string;
  images: string[];
  active: boolean;
  featured: boolean;
};

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

export function ProductForm({ id, initial, categories }: { id: number | null; initial: ProductFormValues; categories: { id: number; name: string }[] }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, startSave] = useTransition();
  const [deleting, startDelete] = useTransition();

  const set = <K extends keyof ProductFormValues>(k: K, value: ProductFormValues[K]) => setV((s) => ({ ...s, [k]: value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...v, price: v.price.replace(",", "."), regularPrice: v.regularPrice.replace(",", ".") };
    const check = productFormSchema.safeParse({ ...payload, price: payload.price || undefined, regularPrice: payload.regularPrice || undefined });
    if (!check.success) {
      const errs = fieldErrors(check.error);
      setErrors(errs);
      document.getElementById(`pf-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setErrors({});
    startSave(async () => {
      const res = await saveProduct(id, payload);
      if (!res.ok) {
        setErrors(res.errors ?? {});
        toast.error(res.error);
        return;
      }
      toast.success(id ? "Producto actualizado" : "Producto creado");
      if (!id) router.replace(`/admin/productos/${res.id}`);
      else router.refresh();
    });
  };

  const err = (k: string) =>
    errors[k] ? (
      <p id={`pe-${k}`} className="field-error">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: string) => ({ id: `pf-${k}`, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `pe-${k}` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <section className="space-y-4 rounded-[1.25rem] bg-white p-5 ring-1 ring-linea sm:p-6">
          <div>
            <label htmlFor="pf-name" className="label">
              Nombre
            </label>
            <input
              {...a11y("name")}
              value={v.name}
              onChange={(e) => {
                set("name", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value));
              }}
              className="field"
            />
            {err("name")}
          </div>
          <div>
            <label htmlFor="pf-slug" className="label">
              URL
            </label>
            <div className="flex items-center rounded-2xl ring-1 ring-linea focus-within:ring-2 focus-within:ring-panel">
              <span className="pl-4 text-sm text-tinta-2">/producto/</span>
              <input
                {...a11y("slug")}
                value={v.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value.toLowerCase());
                }}
                className="h-12 min-w-0 flex-1 rounded-r-2xl bg-transparent pr-4 outline-none"
              />
            </div>
            {err("slug")}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="pf-brand" className="label">
                Marca
              </label>
              <input {...a11y("brand")} value={v.brand} onChange={(e) => set("brand", e.target.value)} className="field" />
            </div>
            <div>
              <label htmlFor="pf-sku" className="label">
                Referencia (SKU)
              </label>
              <input {...a11y("sku")} value={v.sku} onChange={(e) => set("sku", e.target.value)} className="field" />
            </div>
            <div>
              <label htmlFor="pf-categoryId" className="label">
                Categoría
              </label>
              <select {...a11y("categoryId")} value={v.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="field">
                <option value="">Elegir…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {err("categoryId")}
            </div>
          </div>
        </section>

        <section className="rounded-[1.25rem] bg-white p-5 ring-1 ring-linea sm:p-6">
          <h2 className="mb-4 font-sans text-lg font-bold tracking-normal">Imágenes</h2>
          <ImageUploader value={v.images} onChange={(images) => set("images", images)} />
          {err("images")}
        </section>

        <section className="space-y-4 rounded-[1.25rem] bg-white p-5 ring-1 ring-linea sm:p-6">
          <div>
            <label htmlFor="pf-shortDescription" className="label">
              Resumen
            </label>
            <textarea {...a11y("shortDescription")} rows={2} value={v.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className="field h-auto py-3" />
            {err("shortDescription")}
          </div>
          <div>
            <label htmlFor="pf-description" className="label">
              Descripción
            </label>
            <textarea {...a11y("description")} rows={14} value={v.description} onChange={(e) => set("description", e.target.value)} className="field h-auto py-3 font-mono text-sm" />
            <p className="mt-1 text-xs text-tinta-2">Texto plano. Una línea corta sin punto final se muestra como subtítulo; una línea que empieza por «-» se muestra como viñeta.</p>
          </div>
        </section>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
        <section className="space-y-4 rounded-[1.25rem] bg-white p-5 ring-1 ring-linea">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pf-price" className="label">
                Precio (€)
              </label>
              <input {...a11y("price")} inputMode="decimal" value={v.price} onChange={(e) => set("price", e.target.value)} className="field" placeholder="Consultar" />
              {err("price")}
            </div>
            <div>
              <label htmlFor="pf-regularPrice" className="label">
                Antes (€)
              </label>
              <input {...a11y("regularPrice")} inputMode="decimal" value={v.regularPrice} onChange={(e) => set("regularPrice", e.target.value)} className="field" placeholder="—" />
              {err("regularPrice")}
            </div>
          </div>
          <p className="-mt-2 text-xs text-tinta-2">IVA incluido. Sin precio, el producto se muestra como «Precio bajo consulta».</p>
          <div>
            <label htmlFor="pf-stockStatus" className="label">
              Disponibilidad
            </label>
            <select {...a11y("stockStatus")} value={v.stockStatus} onChange={(e) => set("stockStatus", e.target.value as ProductFormValues["stockStatus"])} className="field">
              <option value="in_stock">En stock</option>
              <option value="backorder">Bajo pedido</option>
              <option value="out_of_stock">Agotado</option>
            </select>
          </div>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={v.active} onChange={(e) => set("active", e.target.checked)} className="size-5 accent-[var(--color-panel)]" />
            Visible en la tienda
          </label>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={v.featured} onChange={(e) => set("featured", e.target.checked)} className="size-5 accent-[var(--color-panel)]" />
            Destacado en portada
          </label>
          <button type="submit" className="btn btn-sol w-full" disabled={saving}>
            {saving ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
            {id ? "Guardar cambios" : "Crear producto"}
          </button>
          {id ? (
            <Link href={`/producto/${initial.slug}`} target="_blank" className="btn btn-outline w-full">
              <ExternalLink className="size-4" aria-hidden /> Ver en la tienda
            </Link>
          ) : null}
        </section>
        {id ? (
          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              if (!window.confirm("¿Eliminar este producto? Si solo quieres ocultarlo, desmarca «Visible en la tienda».")) return;
              startDelete(async () => {
                const res = await deleteProduct(id);
                if (res.ok) {
                  toast.success("Producto eliminado");
                  router.replace("/admin/productos");
                } else toast.error(res.error ?? "Error");
              });
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 className="size-4" aria-hidden /> Eliminar producto
          </button>
        ) : null}
      </aside>
    </form>
  );
}
