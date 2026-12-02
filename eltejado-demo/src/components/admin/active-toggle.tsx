"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleActive } from "@/app/admin/productos/actions";

export function ActiveToggle({ id, active }: { id: number; active: boolean }) {
  const [on, setOn] = useState(active);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={on ? "Visible en la tienda (pulsa para ocultar)" : "Oculto (pulsa para mostrar)"}
      disabled={pending}
      onClick={() => {
        const next = !on;
        setOn(next);
        start(async () => {
          const res = await toggleActive(id, next);
          if (!res.ok) {
            setOn(!next);
            toast.error("No se ha podido cambiar");
          }
        });
      }}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-hoja" : "bg-linea"}`}
    >
      <span className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}
