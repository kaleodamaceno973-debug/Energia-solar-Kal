"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { setOrderStatus } from "@/app/admin/pedidos/actions";
import { ORDER_STATUSES, ORDER_STATUS_LABEL } from "@/lib/validation";

export function StatusSelect({ orderId, status, withNote = false }: { orderId: string; status: string; withNote?: boolean }) {
  const [value, setValue] = useState(status);
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();

  const save = (next: string) => {
    const prev = value;
    setValue(next);
    start(async () => {
      const res = await setOrderStatus({ orderId, status: next, note: note || undefined });
      if (res.ok) {
        toast.success(`Estado: ${ORDER_STATUS_LABEL[next as keyof typeof ORDER_STATUS_LABEL]}`);
        setNote("");
      } else {
        setValue(prev);
        toast.error(res.error ?? "Error");
      }
    });
  };

  return (
    <div className={withNote ? "space-y-3" : "flex items-center gap-2"}>
      {withNote ? (
        <div>
          <label htmlFor={`note-${orderId}`} className="label">
            Nota para el cliente (opcional)
          </label>
          <input id={`note-${orderId}`} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Ej.: número de seguimiento SEUR 123456" className="field" />
        </div>
      ) : null}
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor={`st-${orderId}`}>
          Estado del pedido
        </label>
        <select id={`st-${orderId}`} value={value} disabled={pending} onChange={(e) => save(e.target.value)} className="field h-10 w-auto min-w-40 py-0 text-sm">
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        {pending ? <Loader2 className="size-4 animate-spin text-tinta-2" aria-label="Guardando" /> : null}
      </div>
    </div>
  );
}
