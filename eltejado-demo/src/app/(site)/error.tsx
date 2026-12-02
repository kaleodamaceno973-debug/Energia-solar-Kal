"use client";

import { useEffect } from "react";
import Link from "next/link";
import { LostSun } from "@/components/site/lost-sun";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <LostSun code="500" title="Algo ha fallado al cargar esta página" text="Ha sido un error nuestro, no tuyo. Prueba de nuevo; si persiste, escríbenos por WhatsApp y te atendemos.">
      <button type="button" onClick={reset} className="btn btn-sol">
        Reintentar
      </button>
      <Link href="/" className="btn btn-ghost-light">
        Volver al inicio
      </Link>
    </LostSun>
  );
}
