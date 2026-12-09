"use client";
import * as T from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

/** Segmented control. */
export const Tabs = T.Root;
export function TabsList({ className, ...p }: React.ComponentProps<typeof T.List>) {
  return <T.List className={cn("no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl bg-surface-3/70 p-1", className)} {...p} />;
}
export function TabsTrigger({ className, ...p }: React.ComponentProps<typeof T.Trigger>) {
  return (
    <T.Trigger
      className={cn(
        "whitespace-nowrap rounded-[9px] px-3 py-1.5 text-[13px] font-medium text-muted transition hover:text-fg data-[state=active]:bg-surface data-[state=active]:text-fg data-[state=active]:shadow-soft",
        className,
      )}
      {...p}
    />
  );
}
export const TabsContent = T.Content;

/** Segmented control for plain buttons/links (not tab panels). */
export function Segmented<T extends string>({
  value, onChange, options, className, label,
}: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode }[]; className?: string; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl bg-surface-3/70 p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "whitespace-nowrap rounded-[9px] px-3 py-1.5 text-[13px] font-medium transition",
            value === o.value ? "bg-surface text-fg shadow-soft" : "text-muted hover:text-fg",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
