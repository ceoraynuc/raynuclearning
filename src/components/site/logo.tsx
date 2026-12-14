import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * The Raynuc mark: a nucleus with one orbit and its electron — "ray" + "nucleus".
 * Drawn in SVG so it stays crisp from 16px favicons to hero sizes.
 */
export function RaynucMark({ className, title }: { className?: string; title?: string }) {
  // Unique gradient id per instance: a shared id breaks when the first copy sits in a hidden sidebar.
  const gid = `raynuc-g-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 shrink-0", className)} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3a66ff" />
          <stop offset="1" stopColor="#1636d4" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${gid})`} />
      <path d="M45.02 21.07 A17 17 0 1 1 29.05 15.26" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="32" r="6.5" fill="#fff" />
      <circle cx="37.8" cy="16" r="4" fill="#fff" />
    </svg>
  );
}

export function Logo({ className, compact, short, href = "/" }: { className?: string; compact?: boolean; short?: boolean; href?: string }) {
  return (
    <Link href={href} className={cn("group flex items-center gap-2.5 rounded-lg", className)} aria-label="Raynuc Learning home">
      <RaynucMark />
      {!compact && (
        <span className="display text-[19px] font-bold leading-none tracking-[-0.03em]">
          Raynuc{!short && <span className="font-medium text-muted"> Learning</span>}
        </span>
      )}
    </Link>
  );
}
