"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX = 5 * 1024 * 1024;

/** Sube imágenes al bucket "media" de Supabase Storage (solo administradores, según RLS). */
export function ImageUploader({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const upload = async (files: FileList | File[]) => {
    const list = [...files].slice(0, 12 - value.length);
    if (!list.length) return;
    setBusy(true);
    const supabase = createClient();
    const urls: string[] = [];
    for (const file of list) {
      if (!TYPES.includes(file.type)) {
        toast.error(`${file.name}: usa JPG, PNG, WebP o AVIF`);
        continue;
      }
      if (file.size > MAX) {
        toast.error(`${file.name}: máximo 5 MB`);
        continue;
      }
      const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `products/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) {
        toast.error(`${file.name}: no se ha podido subir`);
        continue;
      }
      urls.push(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
    }
    if (urls.length) {
      onChange([...value, ...urls]);
      toast.success(urls.length === 1 ? "Imagen subida" : `${urls.length} imágenes subidas`);
    }
    setBusy(false);
  };

  const move = (i: number, d: number) => {
    const next = [...value];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };

  return (
    <div>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((src, i) => (
          <li key={src} className="group relative aspect-square overflow-hidden rounded-xl bg-white ring-1 ring-linea">
            <Image referrerPolicy="no-referrer" src={src} alt={`Imagen ${i + 1}`} fill sizes="160px" className="object-contain p-2" />
            {i === 0 ? <span className="absolute top-1.5 left-1.5 rounded-full bg-marino px-2 py-0.5 text-[0.6875rem] font-semibold text-white">Principal</span> : null}
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <span className="flex gap-1">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="grid size-8 place-items-center rounded-full bg-white shadow ring-1 ring-linea disabled:opacity-40" aria-label="Mover a la izquierda">
                  <ArrowLeft className="size-4" aria-hidden />
                </button>
                <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="grid size-8 place-items-center rounded-full bg-white shadow ring-1 ring-linea disabled:opacity-40" aria-label="Mover a la derecha">
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </span>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-8 place-items-center rounded-full bg-white text-red-700 shadow ring-1 ring-linea" aria-label={`Quitar imagen ${i + 1}`}>
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </li>
        ))}
        {value.length < 12 ? (
          <li>
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                upload(e.dataTransfer.files);
              }}
              disabled={busy}
              className={`grid aspect-square w-full place-items-center rounded-xl border-2 border-dashed text-sm text-tinta-2 transition ${drag ? "border-panel bg-panel/5" : "border-linea hover:border-tinta-2"}`}
            >
              <span className="flex flex-col items-center gap-1.5 p-2 text-center">
                {busy ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <ImagePlus className="size-6" aria-hidden />}
                {busy ? "Subiendo…" : "Subir o arrastrar"}
              </span>
            </button>
          </li>
        ) : null}
      </ul>
      <input ref={input} type="file" accept={TYPES.join(",")} multiple hidden onChange={(e) => e.target.files && upload(e.target.files)} />
      <p className="mt-2 text-xs text-tinta-2">JPG, PNG, WebP o AVIF, hasta 5 MB. La primera es la imagen principal.</p>
    </div>
  );
}
