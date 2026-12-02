import { NextResponse } from "next/server";
import { z } from "zod";
import { quickSearch } from "@/lib/catalog";

const querySchema = z.string().trim().min(2).max(80);

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(new URL(request.url).searchParams.get("q") ?? "");
  if (!parsed.success) return NextResponse.json({ results: [] });
  const results = await quickSearch(parsed.data);
  return NextResponse.json(
    {
      results: results.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        brand: r.brand,
        price_cents: r.price_cents,
        image: r.images[0] ?? null,
      })),
    },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
