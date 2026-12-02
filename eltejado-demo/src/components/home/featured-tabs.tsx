"use client";

import Link from "next/link";
import * as Tabs from "@radix-ui/react-tabs";
import { motion } from "framer-motion";
import { useState } from "react";
import { ProductCard } from "@/components/shop/product-card";
import type { ProductCard as ProductCardData } from "@/lib/catalog";

export function FeaturedTabs({ groups }: { groups: { slug: string; label: string; products: ProductCardData[] }[] }) {
  const [value, setValue] = useState(groups[0]?.slug ?? "");
  return (
    <Tabs.Root value={value} onValueChange={setValue}>
      <Tabs.List className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0" aria-label="Familias de productos">
        {groups.map((g) => (
          <Tabs.Trigger
            key={g.slug}
            value={g.slug}
            className="relative shrink-0 rounded-full px-5 py-2.5 text-[0.9375rem] font-semibold text-tinta-2 transition-colors hover:text-tinta data-[state=active]:text-white"
          >
            {value === g.slug ? (
              <motion.span layoutId="tab-pill" className="absolute inset-0 -z-0 rounded-full bg-marino" transition={{ type: "spring", damping: 30, stiffness: 350 }} />
            ) : null}
            <span className="relative">{g.label}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {groups.map((g) => (
        <Tabs.Content key={g.slug} value={g.slug} className="mt-8 outline-none">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
          >
            {g.products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </motion.div>
          <div className="mt-8 text-center">
            <Link href={`/tienda?cat=${g.slug}`} className="btn btn-outline">
              Ver todo en {g.label.toLowerCase()}
            </Link>
          </div>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
