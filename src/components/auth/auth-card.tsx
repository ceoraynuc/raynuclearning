import { cn } from "@/lib/utils";

export function AuthCard({ title, description, children, footer, className }: { title: string; description?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("", className)}>
      <h1 className="display text-[34px] font-bold">{title}</h1>
      {description && <p className="mt-2 text-[15px] text-muted">{description}</p>}
      <div className="mt-8">{children}</div>
      {footer && <div className="mt-8 text-center text-[14px] text-muted">{footer}</div>}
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
