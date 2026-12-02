import { NextResponse } from "next/server";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";
import { SHOWCASE, showcaseData } from "@/lib/showcase";

// Devuelve los datos actuales (precio real) de los productos del carrito.
const bodySchema = z.object({ ids: z.array(z.number().int().positive()).max(60) });

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Petición no válida" }, { status: 400 });
  if (!parsed.data.ids.length) return NextResponse.json({ products: [] });
  if (SHOWCASE) {
    const { byId } = showcaseData();
    const products = parsed.data.ids
      .map((id) => byId.get(id))
      .filter((p) => p != null)
      .map(({ id, slug, name, price_cents, stock_status, images }) => ({ id, slug, name, price_cents, stock_status, image: images[0] ?? null }));
    return NextResponse.json({ products });
  }
  const { data, error } = await createPublicClient()
    .from("products")
    .select("id, slug, name, price_cents, stock_status, images")
    .in("id", parsed.data.ids)
    .eq("active", true);
  if (error) return NextResponse.json({ error: "No se pudo actualizar el carrito" }, { status: 500 });
  return NextResponse.json({
    products: (data ?? []).map((p) => ({ ...p, image: p.images[0] ?? null, images: undefined })),
  });
}
