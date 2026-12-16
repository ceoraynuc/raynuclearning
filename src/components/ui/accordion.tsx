"use client";
import * as A from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function Accordion({ items, className }: { items: { id: string | number; q: string; a: React.ReactNode }[]; className?: string }) {
  return (
    <A.Root type="single" collapsible className={cn("divide-y divide-line rounded-[20px] bg-surface shadow-sm ring-1 ring-line", className)}>
      {items.map((it) => (
        <A.Item key={it.id} value={String(it.id)}>
          <A.Header>
            <A.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[0.9375rem] font-medium hover:bg-surface-2/60 sm:px-6">
              {it.q}
              <Plus className="size-4 shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-45" />
            </A.Trigger>
          </A.Header>
          <A.Content className="overflow-hidden px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6">{it.a}</A.Content>
        </A.Item>
      ))}
    </A.Root>
  );
}
