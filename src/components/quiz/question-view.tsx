"use client";

import { Check, X } from "lucide-react";
import { useEffect } from "react";
import { MathText } from "@/components/ui/math-text";
import { Badge } from "@/components/ui/badge";
import type { Question } from "@/lib/api/types";
import { cn } from "@/lib/utils";

type Reveal = { correct: string; selected: string | null } | null;

const difficultyTone = { easy: "success", medium: "warn", hard: "danger" } as const;

/**
 * One MCQ. In practice mode `reveal` marks the correct/wrong options after answering;
 * in exam mode `reveal` stays null and options only show the selection.
 */
export function QuestionView({
  question, number, total, selected, onSelect, reveal, disabled, shortcuts = true, className, headerExtra, size = "md",
}: {
  question: Question;
  number: number;
  total?: number;
  selected: string | null;
  onSelect?: (key: string) => void;
  reveal?: Reveal;
  disabled?: boolean;
  shortcuts?: boolean;
  className?: string;
  headerExtra?: React.ReactNode;
  /** "lg" for focus runners. */
  size?: "md" | "lg";
}) {
  useEffect(() => {
    if (!shortcuts || disabled || !onSelect) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable=true], [role=dialog]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase();
      const idx = ["1", "2", "3", "4", "5"].indexOf(k);
      const opt = idx >= 0 ? question.options[idx] : question.options.find((o) => o.key === k);
      if (opt) {
        e.preventDefault();
        onSelect(opt.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts, disabled, onSelect, question.options]);

  const tone = difficultyTone[question.difficulty as keyof typeof difficultyTone] ?? "default";

  return (
    <div className={cn("flex flex-col", size === "lg" ? "gap-7" : "gap-6", className)}>
      <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted">
        <span className="font-semibold text-fg tabular-nums">
          Question {number}
          {total ? <span className="font-normal text-subtle"> of {total}</span> : null}
        </span>
        <span className="hidden h-3.5 w-px bg-line-strong sm:block" aria-hidden />
        <span>{question.subject?.name}</span>
        {question.topic?.name && <span className="truncate text-subtle">{question.topic.name}</span>}
        <Badge variant={tone} className="capitalize">{question.difficulty}</Badge>
        {headerExtra && <div className="ml-auto flex items-center gap-1">{headerExtra}</div>}
      </div>

      <MathText
        as="div"
        text={question.stem}
        className={cn("font-medium leading-[1.55] tracking-[-0.01em] text-fg", size === "lg" ? "text-[19px] sm:text-[22px]" : "text-[17px] sm:text-[19px]")}
      />
      {question.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={question.image_url} alt="Figure for this question" className="max-h-72 w-auto rounded-2xl bg-white object-contain ring-1 ring-line" />
      )}

      <div role="radiogroup" aria-label={`Options for question ${number}`} className="grid gap-2.5">
        {question.options.map((o) => {
          const isSel = selected === o.key;
          const isCorrect = !!reveal && o.key === reveal.correct;
          const isWrongPick = !!reveal && isSel && o.key !== reveal.correct;
          const dim = !!reveal && !isCorrect && !isWrongPick;
          return (
            <button
              key={o.key}
              type="button"
              role="radio"
              aria-checked={isSel}
              disabled={disabled}
              onClick={() => onSelect?.(o.key)}
              className={cn(
                "group flex w-full items-center gap-4 rounded-2xl bg-surface px-4 py-3.5 text-left text-[15px] shadow-sm ring-1 ring-line transition-all duration-150 sm:px-5 sm:py-4 sm:text-base",
                !disabled && "hover:ring-line-strong hover:shadow-soft",
                isSel && !reveal && "bg-brand-soft/50 ring-2 ring-brand",
                isCorrect && "bg-success-bg ring-2 ring-success",
                isWrongPick && "bg-danger-bg ring-2 ring-danger",
                dim && "opacity-55",
                disabled && "cursor-default",
              )}
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-[10px] text-[13px] font-semibold transition-colors",
                  "bg-surface-2 text-muted group-hover:text-fg",
                  isSel && !reveal && "bg-brand text-white",
                  isCorrect && "bg-success text-white",
                  isWrongPick && "bg-danger text-white",
                )}
              >
                {isCorrect ? <Check className="size-4" strokeWidth={2.6} /> : isWrongPick ? <X className="size-4" strokeWidth={2.6} /> : o.key}
              </span>
              <MathText text={o.text} className="min-w-0 flex-1 break-words" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
