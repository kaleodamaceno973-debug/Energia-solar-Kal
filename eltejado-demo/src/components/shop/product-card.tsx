import Image from "next/image";
import Link from "next/link";
import { discountPercent, formatEUR } from "@/lib/money";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import type { ProductCard as ProductCardData } from "@/lib/catalog";

const STOCK: Record<string, { label: string; className: string }> = {
  in_stock: { label: "En stock", className: "text-hoja-texto" },
  backorder: { label: "Bajo pedido", className: "text-brasa" },
  out_of_stock: { label: "Agotado", className: "text-tinta-2" },
};

export function ProductCard({ product, priority = false }: { product: ProductCardData; priority?: boolean }) {
  const discount = discountPercent(product.price_cents, product.regular_price_cents);
  const stock = STOCK[product.stock_status] ?? STOCK.in_stock;
  const image = product.images[0];
  const purchasable = product.price_cents != null && product.stock_status !== "out_of_stock";

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-linea transition-[box-shadow,transform] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgb(11_30_70/0.35)]">
      <Link href={`/producto/${product.slug}`} className="relative block aspect-square overflow-hidden bg-white" tabIndex={-1} aria-hidden>
        {image ? (
          <Image
            referrerPolicy="no-referrer"
            src={image}
            alt=""
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw"
            preload={priority}
            loading={priority ? "eager" : undefined}
            className="object-contain p-4 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
          />
        ) : (
          <div className="cells grid size-full place-items-center bg-marino text-sm text-white/60">Sin foto</div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {discount ? <span className="rounded-full bg-brasa px-2.5 py-1 text-xs font-bold text-white">−{discount}%</span> : null}
          {product.is_kit ? <span className="rounded-full bg-marino px-2.5 py-1 text-xs font-semibold text-white">Kit completo</span> : null}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        {product.brand ? <p className="text-[0.8125rem] font-semibold text-panel">{product.brand}</p> : null}
        <h3 className="font-sans text-[0.9375rem] leading-snug font-medium tracking-normal">
          <Link href={`/producto/${product.slug}`} className="line-clamp-3 after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            {discount ? <p className="text-sm text-tinta-2 line-through">{formatEUR(product.regular_price_cents)}</p> : null}
            <p className="font-display text-xl leading-none font-bold sm:text-[1.375rem]">{formatEUR(product.price_cents)}</p>
            <p className={`mt-1.5 text-xs font-semibold ${stock.className}`}>{stock.label}</p>
          </div>
          {purchasable ? (
            <AddToCartButton
              compact
              product={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                image: image ?? null,
                priceCents: product.price_cents!,
              }}
            />
          ) : null}
        </div>
      </div>
    </article>
  );
}
