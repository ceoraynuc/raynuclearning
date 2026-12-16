import { cn } from "@/lib/utils";

export function AuthCard({ title, description, children, footer, className }: { title: string; description?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("", className)}>
      <h1 className="display text-[clamp(1.75rem,3.6vh,2.125rem)] font-bold">{title}</h1>
      {description && <p className="mt-2 text-[0.9375rem] text-muted">{description}</p>}
      <div className="mt-6">{children}</div>
      {footer && <div className="mt-6 text-center text-[0.875rem] text-muted">{footer}</div>}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-danger-bg px-3.5 py-2.5 text-sm text-danger">
      {message}
    </p>
  );
}
