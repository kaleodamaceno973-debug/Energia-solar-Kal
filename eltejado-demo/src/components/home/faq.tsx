"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/lib/site-content-defaults";

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <Accordion.Root type="single" collapsible className="divide-y divide-linea border-y border-linea">
      {items.map((item, i) => (
        <Accordion.Item key={i} value={`faq-${i}`}>
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-left font-display text-xl font-bold sm:text-2xl">
              {item.q}
              <span className="grid size-10 shrink-0 place-items-center rounded-full ring-1 ring-linea transition-[transform,background-color] duration-300 group-data-[state=open]:rotate-45 group-data-[state=open]:bg-sol group-data-[state=open]:ring-sol">
                <Plus className="size-5" aria-hidden />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-[accordion-up_0.3s_ease-out] data-[state=open]:animate-[accordion-down_0.35s_cubic-bezier(0.16,1,0.3,1)]">
            <p className="max-w-3xl pb-6 text-lead text-tinta-2">{item.a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
