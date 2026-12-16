"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** Live countdown digits. Renders a stable placeholder on the server to avoid hydration drift. */
export function Countdown({ to, className, size = "md", tone = "light" }: { to: string; className?: string; size?: "sm" | "md"; tone?: "light" | "dark" }) {
  const target = Date.parse(to);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const p = now === null ? null : parts(target - now);
  const cells: [string, number | undefined][] = [
    ["days", p?.d],
    ["hrs", p?.h],
    ["min", p?.m],
    ["sec", p?.s],
  ];
  return (
    <div className={cn("flex items-end gap-1.5", className)} role="timer" aria-label="Time until the event starts">
      {cells.map(([label, v], i) => (
        <div key={label} className="flex items-end gap-1.5">
          <div className="text-center">
            <div
              className={cn(
                "display grid place-items-center rounded-xl font-bold tabular-nums",
                size === "sm" ? "h-11 w-11 text-[1.375rem]" : "h-14 w-14 text-[1.75rem]",
                tone === "dark" ? "bg-white/10 text-white" : "bg-surface-2 text-fg",
              )}
            >
              {v === undefined ? "--" : String(v).padStart(2, "0")}
            </div>
            <div className={cn("mt-1 text-[0.625rem] font-medium", tone === "dark" ? "text-white/55" : "text-subtle")}>{label}</div>
          </div>
          {i < cells.length - 1 && <span className={cn("display pb-6 text-lg font-bold", tone === "dark" ? "text-white/30" : "text-subtle")}>:</span>}
        </div>
      ))}
    </div>
  );
}
