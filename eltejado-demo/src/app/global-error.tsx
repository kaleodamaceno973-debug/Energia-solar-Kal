"use client";

// Último recurso si falla el propio layout raíz: HTML mínimo sin dependencias.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, minHeight: "100svh", display: "grid", placeItems: "center", background: "#071634", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ padding: 24, maxWidth: 480, textAlign: "center" }}>
          <p style={{ fontSize: 72, fontWeight: 800, color: "#f7a600", margin: 0 }}>500</p>
          <h1 style={{ fontSize: 28, margin: "12px 0" }}>La web no ha podido cargar</h1>
          <p style={{ opacity: 0.75 }}>Prueba de nuevo en unos segundos.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 20, padding: "14px 28px", borderRadius: 999, border: 0, background: "#f7a600", color: "#071634", fontWeight: 700, fontSize: 16, cursor: "pointer" }}
          >
            Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
