/** Solo permite redirecciones internas (evita open redirects tipo //evil.com). */
export function safeNext(next: unknown, fallback = "/cuenta") {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
