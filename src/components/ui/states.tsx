import { AlertTriangle, Inbox, Lock, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Button } from "./button";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon = Inbox, title, description, action, className,
}: { icon?: React.ElementType; title: string; description?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-[24px] border-2 border-dashed border-line bg-surface/60 px-6 py-14 text-center", className)}>
      <div className="mb-4 grid size-14 place-items-center rounded-full bg-brand-soft"><Icon className="size-7 text-brand" /></div>
      <p className="text-[1.0625rem] font-bold">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong", error, onRetry, className,
}: { title?: string; error?: unknown; onRetry?: () => void; className?: string }) {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : null;
  const offline = message === "unreachable" || (error as { code?: string })?.code === "network_error";
  return (
    <div role="alert" className={cn("flex flex-col items-center justify-center rounded-2xl border border-line bg-surface px-6 py-12 text-center", className)}>
      <div className="mb-4 grid size-11 place-items-center rounded-full bg-danger-bg"><AlertTriangle className="size-5 text-danger" /></div>
      <p className="font-medium">{offline ? "Can't reach the Raynuc API" : title}</p>
      <p className="mt-1 max-w-md text-sm text-muted">
        {offline ? "The server didn't respond. It may be starting up or offline — please try again shortly." : message || "Please try again."}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw /> Try again
        </Button>
      )}
    </div>
  );
}

export function ProLock({ what = "this", className }: { what?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center rounded-2xl border border-line bg-surface-2 px-6 py-10 text-center", className)}>
      <div className="mb-3 grid size-11 place-items-center rounded-full bg-raynuc text-white"><Lock className="size-5" /></div>
      <p className="font-medium">Pro unlocks {what}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">Upgrade to Pro (Rs 399/month) for all mocks, the full library and more Raynuc AI help.</p>
      <Button asChild className="mt-5"><Link href="/pricing">See Pro</Link></Button>
    </div>
  );
}
