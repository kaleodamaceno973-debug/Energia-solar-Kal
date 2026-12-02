"use client";

import { useState } from "react";

export function ResetCookieChoice() {
  const [done, setDone] = useState(false);
  return (
    <p>
      <button
        type="button"
        className="btn btn-outline"
        onClick={() => {
          try {
            window.localStorage.removeItem("ets-cookies-v1");
          } catch {
            /* ignorar */
          }
          setDone(true);
          setTimeout(() => window.location.reload(), 400);
        }}
      >
        {done ? "Elección borrada" : "Volver a elegir"}
      </button>
    </p>
  );
}
