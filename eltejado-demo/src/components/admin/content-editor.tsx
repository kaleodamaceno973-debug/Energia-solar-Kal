"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { saveContent, type ContentKey } from "@/app/admin/contenido/actions";
import type { SiteContent } from "@/lib/site-content-defaults";

type Field = { name: string; label: string; type?: "text" | "textarea" | "checkbox" | "number"; hint?: string };

const SECTIONS: { key: Exclude<ContentKey, "faq" | "testimonials">; title: string; fields: Field[] }[] = [
  { key: "announcement", title: "Barra de anuncio", fields: [{ name: "text", label: "Texto" }, { name: "visible", label: "Mostrar la barra", type: "checkbox" }] },
  {
    key: "hero",
    title: "Portada (hero)",
    fields: [
      { name: "title", label: "Titular" },
      { name: "subtitle", label: "Subtítulo", type: "textarea" },
      { name: "primaryCta", label: "Botón principal" },
      { name: "secondaryCta", label: "Botón secundario" },
      { name: "image", label: "Imagen de respaldo (sin 3D)", hint: "Ruta o URL https. Se usa cuando el navegador no tiene WebGL." },
    ],
  },
  { key: "story", title: "Recorrido «Del sol a tu enchufe»", fields: [{ name: "title", label: "Título" }, { name: "intro", label: "Introducción", type: "textarea" }] },
  {
    key: "promoBanner",
    title: "Banner promocional",
    fields: [
      { name: "title", label: "Título" },
      { name: "text", label: "Texto", type: "textarea" },
      { name: "cta", label: "Texto del botón" },
      { name: "href", label: "Enlace del botón", hint: "Ej.: /contacto o /tienda?cat=baterias" },
      { name: "image", label: "Imagen", hint: "Ruta o URL https (opcional)" },
      { name: "visible", label: "Mostrar el banner", type: "checkbox" },
    ],
  },
  {
    key: "contact",
    title: "Datos de contacto",
    fields: [
      { name: "phone", label: "Teléfono principal" },
      { name: "phone2", label: "Teléfono secundario" },
      { name: "whatsapp", label: "WhatsApp (con prefijo, solo números)" },
      { name: "email", label: "Email" },
      { name: "address", label: "Dirección" },
      { name: "hours", label: "Horario / atención" },
    ],
  },
  {
    key: "stats",
    title: "Cifras",
    fields: [
      { name: "reviews", label: "Opiniones en Google", type: "number" },
      { name: "products", label: "Productos", type: "number" },
      { name: "brands", label: "Marcas", type: "number" },
      { name: "years", label: "Años de experiencia", type: "number" },
    ],
  },
];

function useSaver(key: ContentKey) {
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = (value: unknown) =>
    start(async () => {
      const res = await saveContent(key, value);
      setErrors(res.errors ?? {});
      if (res.ok) toast.success("Guardado. La web ya muestra los cambios.");
      else toast.error(res.errors?._form ?? "Revisa los campos marcados");
    });
  return { pending, errors, save };
}

function ObjectSection({ section, initial }: { section: (typeof SECTIONS)[number]; initial: Record<string, unknown> }) {
  const [value, setValue] = useState(initial);
  const { pending, errors, save } = useSaver(section.key);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(value);
      }}
      className="rounded-[1.25rem] bg-white p-5 ring-1 ring-linea sm:p-6"
      aria-labelledby={`sec-${section.key}`}
    >
      <h2 id={`sec-${section.key}`} className="mb-4 font-sans text-lg font-bold tracking-normal">
        {section.title}
      </h2>
      <div className={section.key === "stats" ? "grid grid-cols-2 gap-4 sm:grid-cols-4" : "space-y-4"}>
        {section.fields.map((f) => {
          const id = `${section.key}-${f.name}`;
          const v = value[f.name];
          if (f.type === "checkbox")
            return (
              <label key={f.name} className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" checked={!!v} onChange={(e) => setValue((s) => ({ ...s, [f.name]: e.target.checked }))} className="size-5 accent-[var(--color-panel)]" />
                {f.label}
              </label>
            );
          const common = {
            id,
            value: String(v ?? ""),
            "aria-invalid": !!errors[f.name],
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              setValue((s) => ({ ...s, [f.name]: f.type === "number" ? e.target.value.replace(/\D/g, "") : e.target.value })),
          };
          return (
            <div key={f.name}>
              <label htmlFor={id} className="label">
                {f.label}
              </label>
              {f.type === "textarea" ? <textarea rows={3} className="field h-auto py-3" {...common} /> : <input inputMode={f.type === "number" ? "numeric" : undefined} className="field" {...common} />}
              {f.hint ? <p className="mt-1 text-xs text-tinta-2">{f.hint}</p> : null}
              {errors[f.name] ? <p className="field-error">{errors[f.name]}</p> : null}
            </div>
          );
        })}
      </div>
      <button type="submit" className="btn btn-tinta mt-5 min-h-11" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        Guardar
      </button>
    </form>
  );
}

function ListSection({ k, title, labels, initial }: { k: "faq" | "testimonials"; title: string; labels: [string, string, string, string]; initial: Record<string, string>[] }) {
  const [items, setItems] = useState(initial);
  const { pending, errors, save } = useSaver(k);
  const [a, b] = k === "faq" ? (["q", "a"] as const) : (["name", "text"] as const);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(items);
      }}
      className="rounded-[1.25rem] bg-white p-5 ring-1 ring-linea sm:p-6"
      aria-labelledby={`sec-${k}`}
    >
      <h2 id={`sec-${k}`} className="mb-4 font-sans text-lg font-bold tracking-normal">
        {title}
      </h2>
      <ol className="space-y-4">
        {items.map((it, i) => (
          <li key={i} className="rounded-2xl bg-dia/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-tinta-2">
                {labels[2]} {i + 1}
              </span>
              <button type="button" onClick={() => setItems((s) => s.filter((_, j) => j !== i))} className="grid size-9 place-items-center rounded-full text-red-700 hover:bg-red-50" aria-label={`Quitar ${labels[2].toLowerCase()} ${i + 1}`}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            <label className="label" htmlFor={`${k}-${i}-${a}`}>
              {labels[0]}
            </label>
            <input id={`${k}-${i}-${a}`} className="field" value={it[a] ?? ""} aria-invalid={!!errors[`${i}.${a}`]} onChange={(e) => setItems((s) => s.map((x, j) => (j === i ? { ...x, [a]: e.target.value } : x)))} />
            {errors[`${i}.${a}`] ? <p className="field-error">{errors[`${i}.${a}`]}</p> : null}
            <label className="label mt-3" htmlFor={`${k}-${i}-${b}`}>
              {labels[1]}
            </label>
            <textarea id={`${k}-${i}-${b}`} rows={3} className="field h-auto py-3" value={it[b] ?? ""} aria-invalid={!!errors[`${i}.${b}`]} onChange={(e) => setItems((s) => s.map((x, j) => (j === i ? { ...x, [b]: e.target.value } : x)))} />
            {errors[`${i}.${b}`] ? <p className="field-error">{errors[`${i}.${b}`]}</p> : null}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={items.length >= 20} onClick={() => setItems((s) => [...s, { [a]: "", [b]: "" }])} className="btn btn-outline min-h-11">
          <Plus className="size-4" aria-hidden /> {labels[3]}
        </button>
        <button type="submit" className="btn btn-tinta min-h-11" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          Guardar
        </button>
      </div>
    </form>
  );
}

export function ContentEditor({ content }: { content: SiteContent }) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {SECTIONS.map((s) => (
        <ObjectSection key={s.key} section={s} initial={content[s.key] as unknown as Record<string, unknown>} />
      ))}
      <ListSection k="faq" title="Preguntas frecuentes" labels={["Pregunta", "Respuesta", "Pregunta", "Añadir pregunta"]} initial={content.faq} />
      <ListSection k="testimonials" title="Opiniones de clientes" labels={["Nombre", "Opinión", "Opinión", "Añadir opinión"]} initial={content.testimonials} />
    </div>
  );
}
