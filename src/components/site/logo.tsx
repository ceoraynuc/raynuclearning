import Link from "next/link";
import { LiveLogo } from "./live-logo";
import { cn } from "@/lib/utils";

/**
 * The Raynuc mark: the live scribble "r" in a round sage badge.
 * It keeps moving gently and draws a new form each time it is tapped.
 */
export function RaynucMark({ className, title, still }: { className?: string; title?: string; still?: boolean }) {
  return <LiveLogo className={className} label={title ?? "Raynuc Learning"} still={still} />;
}

export function Logo({ className, compact, short, href = "/" }: { className?: string; compact?: boolean; short?: boolean; href?: string }) {
  return (
    <Link href={href} className={cn("group flex items-center gap-2.5 rounded-lg", className)} aria-label="Raynuc Learning home">
      <RaynucMark />
      {!compact && (
        <span className="display text-[1.1875rem] font-bold leading-none tracking-[-0.03em]">
          Raynuc{!short && <span className="font-medium text-muted"> Learning</span>}
        </span>
      )}
    </Link>
  );
}
