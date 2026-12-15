import { cn } from "@/lib/utils";

export function Progress({ value, className, tone = "brand", label }: { value: number; className?: string; tone?: "brand" | "ink" | "success" | "danger" | "warn"; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const color = { brand: "bg-brand", ink: "bg-ink", success: "bg-success", danger: "bg-danger", warn: "bg-warn" }[tone];
  return (
    <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-3", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-500", color)} style={{ width: `${v}%` }} />
    </div>
  );
}
