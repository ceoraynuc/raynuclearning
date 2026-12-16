"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Compact text countdown ("6d 21h 05m" or "04:12:09"). */
export function Countdown({ to, className }: { to: string; className?: string }) {
  const now = useNow();
  if (now === null) return <span className={className}>—</span>;
  const { d, h, m, s } = parts(new Date(to).getTime() - now);
  return (
    <span className={cn("tabular-nums", className)}>
      {d > 0 ? `${d}d ${h}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(s)}`}
    </span>
  );
}

/**
 * Big countdown in digit tiles — the signature element of event tiles.
 * `tone="ink"` for dark panels, `tone="surface"` on light cards.
 */
export function DigitCountdown({ to, tone = "ink", size = "lg", className }: { to: string; tone?: "ink" | "surface"; size?: "md" | "lg"; className?: string }) {
  const now = useNow();
  const p = now === null ? null : parts(new Date(to).getTime() - now);
  const units: [number | null, string][] = [
    [p ? p.d : null, "days"],
    [p ? p.h : null, "hours"],
    [p ? p.m : null, "min"],
    [p ? p.s : null, "sec"],
  ];
  return (
    <div
      role="timer"
      aria-label={p ? `${p.d} days ${p.h} hours ${p.m} minutes to go` : "Loading countdown"}
      className={cn("flex items-start gap-1.5 sm:gap-2.5", className)}
    >
      {units.map(([v, l], i) => (
        <div key={l} className="flex items-start gap-1.5 sm:gap-2.5">
          <div className="flex flex-col items-center">
            <span
              className={cn(
                "display grid place-items-center rounded-2xl font-bold tabular-nums",
                size === "lg" ? "h-[58px] w-[50px] text-[1.75rem] sm:h-[78px] sm:w-[70px] sm:text-[2.5rem]" : "h-12 w-11 text-2xl",
                tone === "ink" ? "bg-white/[0.08] text-white ring-1 ring-white/10" : "bg-surface-2 text-fg ring-1 ring-line",
                i === 3 && tone === "ink" && "text-[#a6e0ce]",
                i === 3 && tone === "surface" && "text-brand",
              )}
            >
              {v === null ? "––" : pad(v)}
            </span>
            <span className={cn("mt-1.5 text-[0.6875rem] font-medium", tone === "ink" ? "text-white/50" : "text-subtle")}>{l}</span>
          </div>
          {i < 3 && (
            <span className={cn("display font-bold", size === "lg" ? "pt-3 text-xl sm:pt-5 sm:text-2xl" : "pt-2.5 text-lg", tone === "ink" ? "text-white/25" : "text-subtle")} aria-hidden>
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
