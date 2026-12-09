"use client";

import { Check, X } from "lucide-react";
import { useEffect } from "react";
import { MathText } from "@/components/ui/math-text";
import { Badge } from "@/components/ui/badge";
import type { Question } from "@/lib/api/types";
import { cn } from "@/lib/utils";

type Reveal = { correct: string; selected: string | null } | null;

/**
 * One MCQ. In practice mode `reveal` marks the correct/wrong options after answering;
 * in exam mode `reveal` stays null and options only show the selection.
 */
export function QuestionView({
  question, number, total, selected, onSelect, reveal, disabled, shortcuts = true, className, headerExtra,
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

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="font-mono tabular-nums text-fg">
          Q{number}
          {total ? <span className="text-subtle"> / {total}</span> : null}
        </span>
        <span aria-hidden>·</span>
        <span>{question.subject?.name}</span>
        {question.topic?.name && (
          <>
            <span aria-hidden>·</span>
            <span className="truncate">{question.topic.name}</span>
          </>
        )}
        <Badge className="capitalize">{question.difficulty}</Badge>
        {headerExtra && <div className="ml-auto flex items-center gap-1">{headerExtra}</div>}
      </div>

      <MathText as="div" text={question.stem} className="text-[17px] leading-relaxed sm:text-lg" />
      {question.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={question.image_url} alt="Figure for this question" className="max-h-72 w-auto rounded-xl border border-line bg-white object-contain" />
      )}

      <div role="radiogroup" aria-label={`Options for question ${number}`} className="grid gap-2.5">
        {question.options.map((o) => {
          const isSel = selected === o.key;
          const isCorrect = reveal && o.key === reveal.correct;
          const isWrongPick = reveal && isSel && o.key !== reveal.correct;
          return (
            <button
              key={o.key}
              type="button"
              role="radio"
              aria-checked={isSel}
              disabled={disabled}
              onClick={() => onSelect?.(o.key)}
              className={cn(
                "group flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left text-[15px] transition-all duration-150",
                "border-line bg-surface hover:border-line-strong hover:bg-surface-2/60",
                isSel && !reveal && "border-ink bg-surface-2 ring-1 ring-ink",
                isCorrect && "border-success bg-success-bg ring-1 ring-success",
                isWrongPick && "border-danger bg-danger-bg ring-1 ring-danger",
                reveal && !isCorrect && !isWrongPick && "opacity-60",
                disabled && "cursor-default hover:bg-surface",
              )}
            >
              <span
                className={cn(
                  "mt-px grid size-6 shrink-0 place-items-center rounded-full border font-mono text-xs",
                  "border-line-strong text-muted",
                  isSel && !reveal && "border-ink bg-ink text-ink-fg",
                  isCorrect && "border-success bg-success text-white",
                  isWrongPick && "border-danger bg-danger text-white",
                )}
              >
                {isCorrect ? <Check className="size-3.5" /> : isWrongPick ? <X className="size-3.5" /> : o.key}
              </span>
              <MathText text={o.text} className="min-w-0 flex-1 break-words" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
