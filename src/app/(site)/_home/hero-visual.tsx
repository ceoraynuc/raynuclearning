"use client";

import { motion, useReducedMotion } from "motion/react";
import { Sparkles, Trophy } from "lucide-react";
import { MathText } from "@/components/ui/math-text";
import { Badge } from "@/components/ui/badge";
import type { EventItem, Question } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Countdown } from "./countdown";

/**
 * The hero "product moment": real UI pieces layered together — a real question from the
 * bank, a Raynuc hint, and the next real event's countdown.
 */
export function HeroVisual({ question, event, questionCount }: { question: Question | null; event: EventItem | null; questionCount: number | null }) {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 24, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const } };
  const isTrig = question?.id === 190;

  return (
    <div className="relative mx-auto w-full max-w-[540px] lg:mx-0 lg:ml-auto">
      {/* Glow */}
      <div className="pointer-events-none absolute -inset-10 -z-10 rounded-[48px] bg-[radial-gradient(60%_50%_at_60%_40%,rgb(34_81_255/0.16),transparent_70%)] dark:bg-[radial-gradient(60%_50%_at_60%_40%,rgb(77_116_255/0.22),transparent_70%)]" aria-hidden />

      {/* Question card */}
      {question && (
        <motion.div {...enter(0.05)} className="relative rounded-[28px] bg-surface p-6 shadow-lift ring-1 ring-line/70 sm:p-7">
          <div className="flex items-center gap-2 text-[13px] text-muted">
            <span className="font-semibold text-fg">Question 1</span>
            <span className="text-subtle">of 20</span>
            <span className="ml-1">{question.topic?.name}</span>
            <Badge className="ml-auto capitalize">{question.difficulty}</Badge>
          </div>
          <MathText as="p" text={question.stem} className="mt-4 text-[19px] font-medium leading-snug tracking-[-0.01em]" />
          <ul className="mt-5 grid gap-2.5">
            {question.options.map((o, i) => (
              <li
                key={o.key}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] ring-1",
                  i === 2 ? "bg-brand-soft ring-brand" : "bg-surface ring-line",
                )}
              >
                <span className={cn("grid size-7 place-items-center rounded-full text-[13px] font-semibold", i === 2 ? "bg-brand text-brand-fg" : "bg-surface-2 text-muted")}>{o.key}</span>
                <MathText text={o.text} />
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Raynuc hint */}
      <motion.div {...enter(0.35)} className="relative -mt-12 ml-auto mr-[-8px] w-[86%] max-w-[340px] sm:mr-[-28px]">
        <div className="rounded-[24px] bg-surface p-4 shadow-lift ring-1 ring-line/70">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-full bg-raynuc text-white"><Sparkles className="size-3.5" /></span>
            <span className="text-[13px] font-semibold">Raynuc</span>
            <span className="ml-auto rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">Hint only</span>
          </div>
          <p className="ml-auto mt-3 w-fit rounded-2xl rounded-br-md bg-brand px-3.5 py-2 text-[13.5px] text-brand-fg">Can I get a hint without the answer?</p>
          <p className="mt-2 w-[92%] rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed">
            {isTrig ? (
              <MathText text={"Notice that $35^\\circ + 55^\\circ = 90^\\circ$. Which identity turns $\\sin 55^\\circ$ into something about $35^\\circ$?"} />
            ) : (
              "Start by naming the rule this topic uses, then test it on the simplest option first. I'll walk through it once you've tried."
            )}
          </p>
        </div>
      </motion.div>

      {/* Event countdown / live count */}
      <motion.div {...enter(0.55)} className="absolute -left-3 bottom-[-18px] hidden sm:block lg:-left-12">
        {event ? (
          <div className="rounded-[22px] bg-[#0f1218] p-4 text-white shadow-lift ring-1 ring-white/10">
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-white/70"><Trophy className="size-3.5" /> {event.type === "mockathon" ? "Mockathon" : "Prepathon"} starts in</p>
            <Countdown to={event.starts_at} size="sm" tone="dark" className="mt-2.5" />
          </div>
        ) : questionCount !== null ? (
          <div className="rounded-[22px] bg-[#0f1218] px-5 py-4 text-white shadow-lift">
            <p className="display text-[30px] font-bold tabular-nums">{questionCount.toLocaleString("en-PK")}</p>
            <p className="text-[12px] text-white/65">questions ready to practise</p>
          </div>
        ) : null}
      </motion.div>
    </div>
  );
}
