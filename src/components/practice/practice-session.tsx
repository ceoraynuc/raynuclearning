"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CheckCircle2, Lightbulb, Sparkles, X, XCircle } from "lucide-react";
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

const RIGHT = ["Nice work!", "That's right!", "Spot on.", "Correct. Keep it going!", "You got it."];
const WRONG = ["Not quite.", "Close, but not this one.", "Not this time."];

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
  const [hintNonce, setHintNonce] = useState(0);
  const [pending, setPending] = useState<string | null>(null);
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

  const choose = useCallback((key: string) => {
    if (!state && !saving) setPending(key);
  }, [state, saving]);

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
        setPending(null);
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

  const go = useCallback((d: number) => {
    setPending(null);
    setIndex((i) => (i === null ? i : Math.min(items.length - 1, Math.max(0, i + d))));
  }, [items.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, [role=dialog], aside")) return;
      // 1–4 or A–D picks an option (then Enter checks it).
      if (!state && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const n = "1234".indexOf(e.key);
        const letter = n >= 0 ? "ABCD"[n] : /^[a-dA-D]$/.test(e.key) ? e.key.toUpperCase() : null;
        if (letter) {
          choose(letter);
          return;
        }
      }
      if (e.key === "Enter" && !state && pending) {
        e.preventDefault();
        void select(pending);
        return;
      }
      if (e.key === "ArrowRight" || (e.key === "Enter" && state)) go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, state, pending, select, choose]);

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

  // run of right answers ending at the latest answered question
  let run = 0;
  for (let i = items.length - 1; i >= 0; i--) {
    const a = answers[items[i].question.id];
    if (!a) continue;
    if (a.feedback?.is_correct) run++;
    else break;
  }
  const praise = fb ? (fb.is_correct ? RIGHT[index % RIGHT.length] : WRONG[index % WRONG.length]) : "";

  return (
    <div className={cn("transition-[padding] duration-300", panelOpen && "sm:pr-[400px]")}>
      <AppPage className="max-w-[760px] pb-40 pt-4 sm:pt-6">
        {/* top bar: close, progress, count */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href={attempt.mode === "adaptive" ? "/adaptive" : "/practice"} aria-label="Leave session" className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg">
            <X className="size-5" />
          </Link>
          <nav aria-label="Questions" className="flex flex-1 gap-1">
            {items.map((it, i) => {
              const a = answers[it.question.id];
              return (
                <button
                  key={it.question.id}
                  onClick={() => { setPending(null); setIndex(i); }}
                  aria-label={`Question ${i + 1}${a ? (a.feedback?.is_correct ? ", right" : ", wrong") : ""}`}
                  aria-current={i === index ? "step" : undefined}
                  className="group flex h-7 flex-1 items-center"
                >
                  <span
                    className={cn(
                      "h-3 w-full rounded-full transition-all",
                      !a && "bg-surface-3",
                      a?.feedback?.is_correct && "bg-success",
                      a && a.feedback && !a.feedback.is_correct && "bg-danger",
                      i === index && !a && "bg-brand/40 ring-2 ring-brand",
                      i === index && a && "ring-2 ring-fg/30",
                    )}
                  />
                </button>
              );
            })}
          </nav>
          <p className="shrink-0 text-[0.875rem] font-bold tabular-nums text-muted">{index + 1}/{items.length}</p>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.8125rem]">
          <p className="font-semibold text-muted">
            {attempt.mode === "adaptive" ? "Adaptive test" : item.question.topic?.name ?? "Practice"}
            {run >= 2 && <span className="ml-2 rounded-full bg-reward-soft px-2.5 py-0.5 font-bold text-fg">{run} right in a row</span>}
          </p>
          <Button variant="ghost" size="sm" onClick={finish} loading={finishing}>
            {answeredCount === items.length ? "See results" : `End session (${correctCount}/${answeredCount} right)`}
          </Button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={item.question.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.18 }}
            className="mt-6"
          >
            <QuestionView
              question={item.question}
              number={index + 1}
              total={items.length}
              selected={state?.selected ?? pending}
              onSelect={choose}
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

            {fb?.explanation && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[24px] bg-surface p-5 ring-1 ring-line sm:p-6">
                <p className="mb-2 text-[0.875rem] font-bold text-muted">How to solve it</p>
                <MathText as="div" text={fb.explanation} className="text-[0.9688rem] leading-relaxed" />
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </AppPage>

      {/* bottom action bar */}
      <div className={cn("fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t-2 lg:bottom-0 lg:left-[var(--sidebar-w,0px)]", fb ? (fb.is_correct ? "border-success/30 bg-success-bg" : "border-danger/30 bg-danger-bg") : "border-line bg-surface", panelOpen && "sm:right-[400px]")} role={fb ? "status" : undefined}>
        <div className="mx-auto flex max-w-[760px] flex-wrap items-center gap-3 px-4 py-3.5 sm:px-8 sm:py-4">
          {fb ? (
            <>
              <div className="flex min-w-0 basis-full items-center gap-3 sm:basis-auto sm:flex-1">
                <span className={cn("grid size-10 sm:size-11 shrink-0 place-items-center rounded-full text-white", fb.is_correct ? "bg-success" : "bg-danger")}>
                  {fb.is_correct ? <CheckCircle2 className="size-6" /> : <XCircle className="size-6" />}
                </span>
                <div className="min-w-0">
                  <p className={cn("text-[1.0625rem] font-bold", fb.is_correct ? "text-success" : "text-danger")}>{praise}</p>
                  <p className="text-[0.8438rem] text-fg/80">{fb.is_correct ? (run >= 3 ? `${run} in a row. You're on a roll.` : "Read the solution below if you guessed.") : `The answer is ${fb.correct_option}. Mistakes are where the learning happens.`}</p>
                </div>
              </div>
              {!fb.is_correct && (
                <Button variant="raynuc" className="max-sm:flex-1" onClick={() => { setPanelOpen(true); setExplainNonce((n) => n + 1); }}>
                  <Sparkles /> Explain with Raynuc
                </Button>
              )}
              {isLast ? (
                <Button size="lg" className="max-sm:flex-1" onClick={finish} loading={finishing}>See results <ArrowRight /></Button>
              ) : (
                <Button size="lg" className="max-sm:flex-1" onClick={() => go(1)}>Next <ArrowRight /></Button>
              )}
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => { setPanelOpen(true); setHintNonce((n) => n + 1); }}>
                <Lightbulb /> Get a hint
              </Button>
              <div className="ml-auto flex items-center gap-2">
                {!isLast && <Button variant="secondary" onClick={() => go(1)}>Skip</Button>}
                <Button size="lg" onClick={() => pending && select(pending)} disabled={!pending} loading={saving} className="min-w-[120px]">
                  Check
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      <RaynucPanel context={ctx} open={panelOpen} onOpenChange={setPanelOpen} explainNonce={explainNonce} hintNonce={hintNonce} launcherClassName={cn("bottom-[calc(140px+env(safe-area-inset-bottom))] lg:bottom-24", fb && "max-sm:hidden")} />
    </div>
  );
}
