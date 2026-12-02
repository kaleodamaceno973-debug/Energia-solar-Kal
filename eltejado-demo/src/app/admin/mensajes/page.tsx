import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata = { title: "Mensajes" };

const dateFmt = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Madrid" });

export default async function MensajesPage() {
  const { db } = await requireAdmin();
  const { data } = await db.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Mensajes de contacto</h1>
      {data?.length ? (
        <ul className="mt-8 space-y-4">
          {data.map((m) => (
            <li key={m.id} className="rounded-[1.25rem] bg-white p-5 ring-1 ring-linea">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">{m.name}</p>
                <p className="text-sm text-tinta-2">{dateFmt.format(new Date(m.created_at))}</p>
              </div>
              <p className="text-sm">
                <a href={`mailto:${m.email}`} className="text-panel hover:underline">
                  {m.email}
                </a>
                {m.phone ? ` · ${m.phone}` : ""}
              </p>
              <p className="mt-3 whitespace-pre-line">{m.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-[1.25rem] bg-white p-10 text-center text-tinta-2 ring-1 ring-linea">No hay mensajes todavía.</p>
      )}
    </>
  );
}
