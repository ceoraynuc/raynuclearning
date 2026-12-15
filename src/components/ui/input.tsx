import { cn } from "@/lib/utils";

const base =
  "w-full rounded-2xl border-2 border-line bg-surface px-4 text-[15px] text-fg placeholder:text-subtle transition focus:border-brand focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 hover:border-line-strong disabled:opacity-60 aria-[invalid=true]:border-danger";

export function Input({ className, ...p }: React.ComponentProps<"input">) {
  return <input className={cn(base, "h-12", className)} {...p} />;
}
export function Textarea({ className, ...p }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(base, "min-h-28 py-3", className)} {...p} />;
}
export function NativeSelect({ className, ...p }: React.ComponentProps<"select">) {
  return <select className={cn(base, "h-12 appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238b8b91' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...p} />;
}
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
