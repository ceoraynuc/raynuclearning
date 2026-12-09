import { cn } from "@/lib/utils";

export function Container({ className, ...p }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)} {...p} />;
}

export function PageHeader({
  eyebrow, title, description, actions, className,
}: { eyebrow?: string; title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 border-b border-line pb-8 pt-10 sm:flex-row sm:items-end sm:justify-between sm:pt-14", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 text-[15px] leading-relaxed text-muted text-pretty">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, description, className, align = "left" }: { eyebrow?: string; title: React.ReactNode; description?: React.ReactNode; className?: string; align?: "left" | "center" }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">{eyebrow}</p>}
      <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 text-[15px] leading-relaxed text-muted text-pretty">{description}</p>}
    </div>
  );
}

export function Stat({ label, value, hint, className }: { label: string; value: React.ReactNode; hint?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-line bg-surface p-4 sm:p-5", className)}>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl leading-none tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-2 text-xs text-subtle">{hint}</p>}
    </div>
  );
}
