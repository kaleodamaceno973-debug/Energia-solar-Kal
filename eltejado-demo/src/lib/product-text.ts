const BOILERPLATE = /No solo somos|Somos Empresa Instaladora/i;

export type DescBlock = { type: "h" | "p" | "li"; text: string };

/** Convierte la descripción en texto plano del catálogo en bloques legibles. */
export function descriptionBlocks(description: string | null | undefined): DescBlock[] {
  if (!description) return [];
  const blocks: DescBlock[] = [];
  for (const raw of description.split(/\n+/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line || BOILERPLATE.test(line)) continue;
    if (/^[•\-–·*]\s*/.test(line)) blocks.push({ type: "li", text: line.replace(/^[•\-–·*]\s*/, "") });
    else if (line.length < 70 && !/[.:;,]$/.test(line) && blocks.length) blocks.push({ type: "h", text: line });
    else blocks.push({ type: "p", text: line });
  }
  // La primera línea suele repetir el nombre del producto.
  if (blocks[0]?.type === "p" && blocks[0].text.length < 120 && !/[.]$/.test(blocks[0].text)) blocks.shift();
  return blocks.slice(0, 80);
}

export function cleanShort(text: string | null | undefined) {
  if (!text || BOILERPLATE.test(text)) return null;
  return text.trim() || null;
}
