"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/** The Raynuc mark at poster size: a nucleus with its open orbit, the electron slowly travelling the ring. */
export function OrbitArt({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={cn("relative", className)} aria-hidden>
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
        <circle cx="100" cy="100" r="92" fill="none" stroke="rgb(255 255 255 / 0.06)" strokeWidth="1" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="1" />
        <circle cx="100" cy="100" r="53" fill="none" stroke="#a6e0ce" strokeWidth="14" strokeLinecap="round" strokeDasharray="277 56" transform="rotate(-82 100 100)" />
        <circle cx="100" cy="100" r="20" fill="#fff" />
      </svg>
      <motion.div
        className="absolute inset-0"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        <span className="absolute left-1/2 top-[23.5%] size-[18px] -translate-y-1/2 -translate-x-1/2 rounded-full bg-white" />
      </motion.div>
    </div>
  );
}
