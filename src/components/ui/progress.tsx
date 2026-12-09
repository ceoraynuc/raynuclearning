import { cn } from "@/lib/utils";

export function Progress({ value, className, tone = "ink", label }: { value: number; className?: string; tone?: "ink" | "success" | "danger" | "warn"; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const color = { ink: "bg-ink", success: "bg-success", danger: "bg-danger", warn: "bg-warn" }[tone];
  return (
    <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-2", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-500", color)} style={{ width: `${v}%` }} />
    </div>
  );
}
