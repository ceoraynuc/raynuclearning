import { cn } from "@/lib/utils";

/** Typographic badge for an entry test (no university logos: we don't have rights to them). */
export function TestMonogram({ name, className, size = "md" }: { name: string; className?: string; size?: "md" | "lg" }) {
  const word = name.replace(/\(.*?\)/g, "").trim().split(/[\s-]+/)[0] ?? name;
  const text = word.length <= 4 ? word : word.slice(0, 4);
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-2xl bg-brand-soft font-bold tracking-[-0.03em] text-brand",
        size === "md" ? "size-12 text-[13px]" : "size-16 text-[16px]",
        className,
      )}
    >
      {text.toUpperCase()}
    </span>
  );
}
