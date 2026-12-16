import { cn } from "@/lib/utils";

export function Container({ className, ...p }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)} {...p} />;
}

/** Page title block. `eyebrow` is a short sentence-case context line, shown in brand colour. */
export function PageHeader({
  eyebrow, title, description, actions, className,
}: { eyebrow?: string; title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-5 pb-8 pt-10 sm:flex-row sm:items-end sm:justify-between sm:pt-14", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-sm font-semibold text-brand">{eyebrow}</p>}
        <h1 className="display text-[2.125rem] font-bold text-balance sm:text-[2.75rem]">{title}</h1>
        {description && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted text-pretty sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, description, className, align = "left" }: { eyebrow?: string; title: React.ReactNode; description?: React.ReactNode; className?: string; align?: "left" | "center" }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="mb-2 text-sm font-semibold text-brand">{eyebrow}</p>}
      <h2 className="display text-3xl font-bold text-balance sm:text-[2.5rem]">{title}</h2>
      {description && <p className="mt-3 text-base leading-relaxed text-muted text-pretty">{description}</p>}
    </div>
  );
}

export function Stat({ label, value, hint, className }: { label: string; value: React.ReactNode; hint?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[20px] bg-surface p-4 shadow-sm ring-1 ring-line sm:p-5", className)}>
      <p className="text-[0.8125rem] font-medium text-muted">{label}</p>
      <p className="display mt-2 text-[2rem] font-bold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-subtle">{hint}</p>}
    </div>
  );
}
