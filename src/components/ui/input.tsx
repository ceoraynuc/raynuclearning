import { cn } from "@/lib/utils";

import { Select } from "./select";

const base =
  "w-full rounded-xl border border-line-strong bg-surface px-4 text-[0.9375rem] text-fg placeholder:text-subtle transition-colors focus:border-brand focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 hover:border-fg/25 disabled:opacity-60 aria-[invalid=true]:border-danger";

export function Input({ className, ...p }: React.ComponentProps<"input">) {
  return <input className={cn(base, "h-12", className)} {...p} />;
}
export function Textarea({ className, ...p }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(base, "min-h-28 py-3", className)} {...p} />;
}
/** Kept under its old name so every form picks up the styled dropdown. */
export const NativeSelect = Select;
export function Label({ className, ...p }: React.ComponentProps<"label">) {
  return <label className={cn("text-sm font-semibold text-fg", className)} {...p} />;
}
export function Field({
  label, htmlFor, error, hint, children, className,
}: { label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs text-danger" role="alert">{error}</p>
      ) : hint ? (
        <p className="text-xs text-subtle">{hint}</p>
      ) : null}
    </div>
  );
}
