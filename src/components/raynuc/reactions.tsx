"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Eye, Heart, Laugh, Lightbulb, PartyPopper, SmilePlus, ThumbsUp, HandHeart, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Reactions are icons, not emoji. Stored as a short key; old emoji values still map. */
const ICONS: Record<string, { icon: LucideIcon; label: string; tone: string }> = {
  like: { icon: ThumbsUp, label: "Like", tone: "text-brand" },
  love: { icon: Heart, label: "Love", tone: "text-danger" },
  idea: { icon: Lightbulb, label: "Mind blown", tone: "text-warning" },
  funny: { icon: Laugh, label: "Funny", tone: "text-warning" },
  thanks: { icon: HandHeart, label: "Thanks", tone: "text-brand" },
  done: { icon: PartyPopper, label: "Got it", tone: "text-brand" },
  look: { icon: Eye, label: "Looking", tone: "text-muted" },
};
const LEGACY: Record<string, string> = { "👍": "like", "❤️": "love", "🤯": "idea", "😂": "funny", "🙏": "thanks", "🎉": "done", "👀": "look" };
const keyOf = (v?: string) => (v ? (LEGACY[v] ?? v) : undefined);
export function reactionLabel(v?: string) {
  const k = keyOf(v);
  return k && ICONS[k] ? ICONS[k].label : "";
}
function ReactionIcon({ value, className }: { value: string; className?: string }) {
  const r = ICONS[keyOf(value) ?? ""] ?? ICONS.like;
  const Icon = r.icon;
  return <Icon className={cn("size-[0.95rem]", r.tone, className)} aria-hidden />;
}

/** The few reactions a student can put on a Raynuc reply. */
export const REACTIONS = ["like", "love", "idea", "funny", "thanks"] as const;

/**
 * How Raynuc reacts to what the student just sent: a heart for thanks,
 * a party for "got it", eyes while it looks at a question.
 */
export function raynucReaction(text: string): string {
  const t = text.toLowerCase();
  if (/\b(thanks|thank you|thx|shukriya|jazak)/.test(t)) return "love";
  if (/\b(got it|makes sense|understood|i see|clear now|solved|passed|i did it)\b/.test(t) || /!\s*$/.test(t)) return "done";
  if (/\?\s*$/.test(t) || /^(what|why|how|when|which|can|is|are|do|does|explain|help)\b/.test(t)) return "look";
  return "like";
}

/** Three dots that bounce while Raynuc writes, in a soft bubble. */
export function TypingDots({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-3", className)} role="status" aria-label="Raynuc is typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full bg-muted"
          animate={reduce ? { opacity: [0.35, 1, 0.35] } : { y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

/** A reaction sitting on the corner of a bubble; it pops in when it appears. */
export function ReactionBadge({ emoji, side, label }: { emoji?: string; side: "left" | "right"; label: string }) {
  return (
    <AnimatePresence>
      {emoji && (
        <motion.span
          key={emoji}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 520, damping: 22 }}
          className={cn(
            "absolute -bottom-3 grid h-6 min-w-6 place-items-center rounded-full bg-surface px-1 text-[0.8125rem] leading-none shadow-sm ring-1 ring-line",
            side === "left" ? "-left-2" : "-right-2",
          )}
          role="img"
          aria-label={label}
        >
          <ReactionIcon value={emoji} className="size-[0.8rem]" />
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/** A small "add reaction" button under a Raynuc reply; tapping an emoji toggles it. */
export function ReactionPicker({ value, onChange }: { value?: string; onChange: (emoji: string | undefined) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative mt-1.5 flex items-center gap-1">
      {value && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="inline-flex h-7 items-center gap-1 rounded-full bg-brand-soft px-2 text-[0.8125rem] ring-1 ring-brand/25 transition hover:ring-brand/50"
          aria-label={`Remove your ${reactionLabel(value)} reaction`}
        >
          <ReactionIcon value={value} />
        </button>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="React to this reply"
        className="grid size-7 place-items-center rounded-full text-subtle transition hover:bg-surface-2 hover:text-fg"
      >
        <SmilePlus className="size-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-0.5 rounded-full bg-surface p-1 shadow-soft ring-1 ring-line"
            role="menu"
          >
            {REACTIONS.map((e) => (
              <button
                key={e}
                type="button"
                role="menuitemradio"
                aria-checked={keyOf(value) === e}
                aria-label={ICONS[e].label}
                onClick={() => {
                  onChange(keyOf(value) === e ? undefined : e);
                  setOpen(false);
                }}
                className={cn("grid size-8 place-items-center rounded-full text-[1.0625rem] transition hover:bg-surface-2", keyOf(value) === e && "bg-brand-soft")}
              >
                <ReactionIcon value={e} className="size-[1.05rem]" />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
