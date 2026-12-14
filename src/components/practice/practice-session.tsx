"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronLeft, Sparkles, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import type { Attempt, AttemptItem } from "@/lib/api/types";
import { QuestionView } from "@/components/quiz/question-view";
import { BookmarkButton, ReportErrorButton } from "@/components/quiz/question-actions";
import { LimitNotice } from "@/components/quiz/limit-notice";
import { RaynucPanel, type RaynucContext } from "@/components/raynuc/raynuc-panel";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";
import { ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { AppPage } from "@/components/app/app-shell";
import { cn } from "@/lib/utils";

type Feedback = { is_correct: boolean; correct_option: string; explanation: string | null };

function feedbackFromItem(it: AttemptItem): Feedback | null {
  if (!it.selected_option || !it.question.correct_option) return null;
  return { is_correct: !!it.is_correct, correct_option: it.question.correct_option, explanation: it.question.explanation ?? null };
}

export function PracticeSession({ id }: { id: number }) {
  const router = useRouter();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["attempt", id], queryFn: () => api.attempt(id) });
  const [index, setIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, { selected: string; feedback: Feedback | null }>>({});
  const [saving, setSaving] = useState(false);
  const [limitError, setLimitError] = useState<unknown>(null);
  const [finishing, setFinishing] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [explainNonce, setExplainNonce] = useState(0);
  const shownAt = useRef<number>(0);

  const attempt = q.data as Attempt | undefined;
  const items = attempt?.items || [];

  // Initialise from the server (resume) once.
  const [initFor, setInitFor] = useState<number | null>(null);
  if (attempt && initFor !== attempt.id) {
    setInitFor(attempt.id);
    const restored: typeof answers = {};
    for (const it of items) if (it.selected_option) restored[it.question.id] = { selected: it.selected_option, feedback: feedbackFromItem(it) };
    setAnswers(restored);
    const firstOpen = items.findIndex((it) => !it.selected_option);
    setIndex(firstOpen === -1 ? Math.max(0, items.length - 1) : firstOpen);
  }

  useEffect(() => {
    if (attempt?.status === "submitted") router.replace(`/results/${attempt.id}`);
  }, [attempt, router]);

  useEffect(() => {
    shownAt.current = Date.now();
  }, [index]);

  const item = index !== null ? items[index] : undefined;
  const state = item ? answers[item.question.id] : undefined;
  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((a) => a.feedback?.is_correct).length;

  const select = useCallback(
    async (key: string) => {
      if (!item || state || saving) return;
      setSaving(true);
      setLimitError(null);
      try {
        const r = await api.answer(id, {
          question_id: item.question.id,
          selected_option: key,
          time_spent_seconds: Math.round((Date.now() - shownAt.current) / 1000),
        });
        setAnswers((a) => ({ ...a, [item.question.id]: { selected: key, feedback: r.feedback } }));
      } catch (e) {
        if (e instanceof ApiError && e.code === "plan_limit_reached") setLimitError(e);
        else toast.error(e instanceof ApiError ? e.message : "Couldn't save your answer");
      } finally {
        setSaving(false);
      }
    },
    [item, state, saving, id],
  );

  const finish = useCallback(async () => {
    setFinishing(true);
    try {
      await api.submit(id);
      await qc.invalidateQueries({ queryKey: ["attempt", id] });
      router.push(`/results/${id}`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Couldn't finish the session");
      setFinishing(false);
    }
  }, [id, qc, router]);

  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : Math.min(items.length - 1, Math.max(0, i + d)))), [items.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, [role=dialog], aside")) return;
      if (e.key === "ArrowRight" || (e.key === "Enter" && state)) go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, state]);

  if (q.isLoading || index === null) {
    if (q.isError) return <AppPage><ErrorState error={q.error} onRetry={() => q.refetch()} /></AppPage>;
    return (
      <AppPage className="max-w-[780px]">
        <div aria-busy="true">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-4 h-2 w-full" />
          <Skeleton className="mt-10 h-16 w-full" />
          <div className="mt-8 space-y-2.5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}</div>
        </div>
      </AppPage>
    );
  }
  if (!attempt || !item) return <AppPage><ErrorState title="This session has no questions" /></AppPage>;

  const fb = state?.feedback;
  const isLast = index === items.length - 1;
  const ctx: RaynucContext = {
    questionId: item.question.id,
    attemptId: attempt.id,
    number: index + 1,
    label: [item.question.subject?.name, item.question.topic?.name].filter(Boolean).join(", "),
    selected: state?.selected ?? null,
    answered: !!state,
    wrong: !!fb && !fb.is_correct,
  };

  return (
    <div className={cn("transition-[padding] duration-300", panelOpen && "sm:pr-[400px]")}>
      <AppPage className="max-w-[780px] pb-32">
        <div className="flex items-center justify-between gap-3">
          <Link href={attempt.mode === "adaptive" ? "/adaptive" : "/practice"} className="flex items-center gap-1 text-sm font-medium text-muted hover:text-fg">
            <ChevronLeft className="size-4" /> {attempt.mode === "adaptive" ? "Adaptive test" : "Practice"}
          </Link>
          <div className="flex items-center gap-3">
            <p className="hidden text-[13px] tabular-nums text-muted sm:block">
              <span className="font-semibold text-fg">{answeredCount}</span> of {items.length} answered
              <span className="ml-3 text-success">{correctCount} right</span>
            </p>
            <Button variant="secondary" size="sm" onClick={finish} loading={finishing}>
              {answeredCount === items.length ? "See results" : "End session"}
            </Button>
          </div>
        </div>

        {/* One segment per question, coloured by result */}
        <nav aria-label="Questions" className="mt-5 flex gap-1">
          {items.map((it, i) => {
            const a = answers[it.question.id];
            return (
              <button
                key={it.question.id}
                onClick={() => setIndex(i)}
                aria-label={`Question ${i + 1}${a ? (a.feedback?.is_correct ? ", right" : ", wrong") : ""}`}
                aria-current={i === index ? "step" : undefined}
                className="group flex h-6 flex-1 items-center"
              >
                <span
                  className={cn(
                    "h-1.5 w-full rounded-full transition-all group-hover:h-2",
                    !a && "bg-surface-3",
                    a?.feedback?.is_correct && "bg-success",
                    a && a.feedback && !a.feedback.is_correct && "bg-danger",
                    i === index && "h-2 ring-2 ring-brand/30",
                    i === index && !a && "bg-brand",
                  )}
                />
              </button>
            );
          })}
        </nav>

        <AnimatePresence mode="wait">
          <motion.div
            key={item.question.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="mt-8"
          >
            <QuestionView
              question={item.question}
              number={index + 1}
              total={items.length}
              selected={state?.selected ?? null}
              onSelect={select}
              disabled={!!state || saving}
              reveal={fb ? { correct: fb.correct_option, selected: state!.selected } : null}
              size="lg"
              headerExtra={
                <>
                  <BookmarkButton questionId={item.question.id} />
                  <ReportErrorButton questionId={item.question.id} />
                </>
              }
            />

            {limitError ? <div className="mt-6"><LimitNotice error={limitError} /></div> : null}

            {fb && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 overflow-hidden rounded-[20px] bg-surface shadow-sm ring-1 ring-line"
                role="status"
              >
                <div className={cn("flex flex-wrap items-center gap-3 px-5 py-4", fb.is_correct ? "bg-success-bg" : "bg-danger-bg")}>
                  {fb.is_correct ? <CheckCircle2 className="size-5 text-success" /> : <XCircle className="size-5 text-danger" />}
                  <p className={cn("text-[15px] font-semibold", fb.is_correct ? "text-success" : "text-danger")}>
                    {fb.is_correct ? "Right answer" : `Not this one. The answer is ${fb.correct_option}.`}
                  </p>
                  {!fb.is_correct && (
                    <Button
                      size="sm"
                      variant="raynuc"
                      className="ml-auto"
                      onClick={() => {
                        setPanelOpen(true);
                        setExplainNonce((n) => n + 1);
                      }}
                    >
                      <Sparkles /> Explain with Raynuc
                    </Button>
                  )}
                </div>
                {fb.explanation && (
                  <div className="px-5 py-4">
                    <p className="mb-1.5 text-[13px] font-semibold text-muted">Explanation</p>
                    <MathText as="div" text={fb.explanation} className="text-[15px] leading-relaxed" />
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => go(-1)} disabled={index === 0}>
            <ArrowLeft /> Previous
          </Button>
          <p className="hidden text-[12px] text-subtle md:block">Keys 1 to 4 or A to D answer, arrows move</p>
          {isLast ? (
            <Button onClick={finish} loading={finishing}>See results <ArrowRight /></Button>
          ) : (
            <Button variant={state ? "primary" : "secondary"} onClick={() => go(1)}>
              {state ? "Next question" : "Skip"} <ArrowRight />
            </Button>
          )}
        </div>
      </AppPage>

      <RaynucPanel context={ctx} open={panelOpen} onOpenChange={setPanelOpen} explainNonce={explainNonce} />
    </div>
  );
}
