"use client";
import * as T from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = T.Root;
export function TabsList({ className, ...p }: React.ComponentProps<typeof T.List>) {
  return <T.List className={cn("inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1", className)} {...p} />;
}
export function TabsTrigger({ className, ...p }: React.ComponentProps<typeof T.Trigger>) {
  return (
    <T.Trigger
      className={cn(
        "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium text-muted transition hover:text-fg data-[state=active]:bg-ink data-[state=active]:text-ink-fg",
        className,
      )}
      {...p}
    />
  );
}
export const TabsContent = T.Content;
