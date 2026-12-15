"use client";

import { useEffect, useRef, useState } from "react";
import { MathText } from "@/components/ui/math-text";
import { LiveLogo } from "@/components/site/live-logo";

/** Reveals a finished reply word by word so long explanations read like a live stream. */
export function TypeOut({ text, animate, onDone }: { text: string; animate: boolean; onDone?: () => void }) {
  const words = text.split(/(\s+)/);
  const [n, setN] = useState(animate ? 0 : words.length);
  const done = n >= words.length;
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });
  useEffect(() => {
    if (!animate) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = reduce ? words.length : 2;
    const id = window.setInterval(() => setN((c) => Math.min(words.length, c + step)), reduce ? 0 : 28);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, text]);
  // Tell the parent once, after the reveal has finished (never during a render).
  useEffect(() => {
    if (animate && done) onDoneRef.current?.();
  }, [animate, done]);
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

/** Raynuc's avatar: the live scribble logo, so Raynuc feels alive while it talks. */
export function RaynucOrb({ className }: { className?: string }) {
  return <LiveLogo className={className ?? "size-8"} label="Raynuc" />;
}
