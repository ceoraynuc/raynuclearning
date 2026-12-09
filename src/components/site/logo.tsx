import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label="Raynuc Learning home">
      <span className="relative size-8 overflow-hidden rounded-full border border-line-strong bg-white">
        <Image src="/logo.png" alt="" fill sizes="32px" className="object-contain p-0.5" priority />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block text-[13px] font-semibold tracking-[0.18em]">RAYNUC</span>
          <span className="block text-[10px] tracking-[0.22em] text-muted">LEARNING</span>
        </span>
      )}
    </Link>
  );
}
