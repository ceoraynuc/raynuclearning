"use client";

import { useEffect, useState } from "react";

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

/** Live countdown to an ISO time. Renders a stable placeholder until mounted (no hydration mismatch). */
export function Countdown({ to, className, compact }: { to: string; className?: string; compact?: boolean }) {
  const now = useNow();
  if (now === null) return <span className={className}>—</span>;
  const { d, h, m, s } = parts(new Date(to).getTime() - now);
  const pad = (n: number) => String(n).padStart(2, "0");
  if (compact) {
    return (
      <span className={className} suppressHydrationWarning>
        {d > 0 ? `${d}d ${h}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(s)}`}
      </span>
    );
  }
  const unit = (v: number, l: string) => (
    <span className="flex flex-col items-center">
      <span className="font-display text-3xl leading-none tabular-nums sm:text-4xl">{pad(v)}</span>
      <span className="mt-1 text-[10px] uppercase tracking-[0.16em] text-subtle">{l}</span>
    </span>
  );
  return (
    <span className={className} role="timer" aria-label={`${d} days ${h} hours ${m} minutes ${s} seconds`}>
      <span className="flex gap-4">
        {unit(d, "days")}
        {unit(h, "hrs")}
        {unit(m, "min")}
        {unit(s, "sec")}
      </span>
    </span>
  );
}
