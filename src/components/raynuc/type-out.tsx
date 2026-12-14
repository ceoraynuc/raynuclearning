"use client";

import { useEffect, useState } from "react";
import { MathText } from "@/components/ui/math-text";

/** Reveals a finished reply word by word so long explanations read like a live stream. */
export function TypeOut({ text, animate, onDone }: { text: string; animate: boolean; onDone?: () => void }) {
  const words = text.split(/(\s+)/);
  const [n, setN] = useState(animate ? 0 : words.length);
  useEffect(() => {
    if (!animate) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = reduce ? words.length : 2;
    const id = window.setInterval(() => {
      setN((c) => {
        if (c >= words.length) {
          window.clearInterval(id);
          onDone?.();
          return c;
        }
        return c + step;
      });
    }, reduce ? 0 : 28);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, text]);
  const done = n >= words.length;
  // Render math only once the text is complete so half-written $…$ never flashes raw.
  return done ? (
    <MathText text={text} />
  ) : (
    <span className="whitespace-pre-line">
      {words.slice(0, n).join("")}
      <span className="ml-0.5 inline-block h-4 w-[3px] translate-y-0.5 animate-pulse rounded-full bg-ai align-baseline" aria-hidden />
    </span>
  );
}

/** Raynuc's avatar: the orbit glyph on the cobalt→violet blend. */
export function RaynucOrb({ className }: { className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-raynuc text-white ${className ?? "size-8"}`} aria-hidden>
      <svg viewBox="0 0 64 64" className="size-[62%]">
        <path d="M45.02 21.07 A17 17 0 1 1 29.05 15.26" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="32" cy="32" r="7" fill="currentColor" />
        <circle cx="37.8" cy="16" r="4.6" fill="currentColor" />
      </svg>
    </span>
  );
}
