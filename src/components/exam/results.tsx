"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowRight, BarChart3, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { Attempt, AttemptItem } from "@/lib/api/types";
import { QuestionView } from "@/components/quiz/question-view";
import { BookmarkButton, ReportErrorButton } from "@/components/quiz/question-actions";
import { RaynucPanel, type RaynucContext } from "@/components/raynuc/raynuc-panel";
import { AppPage } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MathText } from "@/components/ui/math-text";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { Segmented } from "@/components/ui/tabs";
import { cn, formatDateTime, formatDuration, pct } from "@/lib/utils";

type Filter = "all" | "wrong" | "skipped" | "flagged" | "correct";
const PAGE = 10;

const modeLabel: Record<Attempt["mode"], string> = {
  mock: "Grand test",
  event: "Event paper",
  adaptive: "Adaptive test",
  practice: "Practice",
};

/** Score arc: a 270° sweep in sage. */
function ScoreArc({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  const r = 80;
  const c = 2 * Math.PI * r;
  const sweep = 0.75; // 270°
  return (
    <svg viewBox="0 0 200 200" className="size-full rotate-[135deg]" aria-hidden>
      <circle cx="100" cy="100" r={r} fill="none" stroke="var(--surface-3)" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${c * sweep} ${c}`} />
      {v > 0 && <motion.circle
        cx="100" cy="100" r={r} fill="none" stroke="var(--brand)" strokeWidth="14" strokeLinecap="round"
        initial={{ strokeDasharray: `0 ${c}` }}
        animate={{ strokeDasharray: `${c * sweep * (v / 100)} ${c}` }}
        transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1], delay: 0.15 }}
      />}
    </svg>
  );
}

function verdict(p: number) {
  if (p >= 85) return "Excellent paper.";
  if (p >= 70) return "Strong result.";
  if (p >= 50) return "Solid base to build on.";
  if (p >= 30) return "Room to grow. Start with the questions you missed.";
  return "Every mistake below is a topic to revise.";
}

export function Results({ id }: { id: number }) {
  const q = useQuery({ queryKey: ["attempt", id], queryFn: () => api.attempt(id) });
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [panelOpen, setPanelOpen] = useState(false);
  const [ctx, setCtx] = useState<RaynucContext | null>(null);
  const [nonce, setNonce] = useState(0);

  const a = q.data as Attempt | undefined;
  const items = useMemo(() => a?.items || [], [a]);
  const filtered = useMemo(
    () =>
      items.filter((it) => {
        if (filter === "wrong") return it.selected_option && it.is_correct === false;
        if (filter === "skipped") return !it.selected_option;
        if (filter === "flagged") return it.flagged;
        if (filter === "correct") return it.is_correct === true;
        return true;
      }),
    [items, filter],
  );

  if (q.isError) return <AppPage><ErrorState error={q.error} onRetry={() => q.refetch()} /></AppPage>;
  if (!a) {
    return (
      <AppPage>
        <div aria-busy="true">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-3 h-10 w-80" />
          <Skeleton className="mt-8 h-72 w-full rounded-[28px]" />
        </div>
      </AppPage>
    );
  }
  if (a.status !== "submitted") {
    const href = a.mode === "mock" || a.mode === "event" ? `/exam/${a.id}` : `/practice/session/${a.id}`;
    return (
      <AppPage>
        <EmptyState title="This paper is still open" description="Finish and submit it to see your score and the explanations." action={<Button asChild><Link href={href}>Continue</Link></Button>} />
      </AppPage>
    );
  }

  const percent = a.max_score ? Math.max(0, ((a.score ?? 0) / a.max_score) * 100) : a.accuracy ?? 0;
  const isExam = a.mode === "mock" || a.mode === "event";
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);

  const openExplain = (it: AttemptItem, wantExplain: boolean) => {
    setCtx({
      questionId: it.question.id,
      attemptId: a.id,
      number: it.position,
      label: [it.question.subject?.name, it.question.topic?.name].filter(Boolean).join(", "),
      selected: it.selected_option,
      answered: !!it.selected_option,
      wrong: !!it.selected_option && it.is_correct === false,
    });
    setPanelOpen(true);
    if (wantExplain) setNonce((n) => n + 1);
  };

  const counts: Record<Filter, number> = {
    all: items.length,
    wrong: items.filter((it) => it.selected_option && it.is_correct === false).length,
    skipped: items.filter((it) => !it.selected_option).length,
    flagged: items.filter((it) => it.flagged).length,
    correct: items.filter((it) => it.is_correct === true).length,
  };

  const scoreText = Number.isInteger(a.score ?? 0) ? String(a.score ?? 0) : (a.score ?? 0).toFixed(2);

  return (
    <div className={cn("transition-[padding] duration-300", panelOpen && "sm:pr-[400px]")}>
      <AppPage className="pb-32">
        <p className="text-sm font-semibold text-brand">{modeLabel[a.mode]} result</p>
        <h1 className="display mt-1 text-[1.875rem] font-bold sm:text-[2.375rem]">{a.title}</h1>
        <p className="mt-2 text-sm text-muted">
          Submitted {formatDateTime(a.submitted_at)}
          {a.entry_test && <span className="ml-2 text-subtle">{a.entry_test.short_name}</span>}
        </p>

        {/* The score moment */}
        <Card variant="raised" className="mt-8 overflow-hidden rounded-[28px]">
          <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[260px_1fr] md:items-center">
            <div className="relative mx-auto size-[220px] sm:size-[240px]">
              <ScoreArc value={percent} />
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="display text-[4rem] font-bold leading-none tabular-nums tracking-[-0.04em]">{scoreText}</p>
                  <p className="mt-1.5 text-sm text-muted">out of {a.max_score ?? a.total_questions}</p>
                </div>
              </div>
            </div>
            <div>
              <p className="display text-[1.625rem] font-bold leading-tight sm:text-[1.875rem]">{verdict(percent)}</p>
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
                {[
                  { l: "Accuracy", v: pct(a.accuracy) },
                  ...(isExam ? [{ l: "Percentile", v: a.percentile !== null ? pct(a.percentile) : "—" }] : []),
                  { l: "Right", v: a.correct_count, c: "text-success" },
                  { l: "Wrong", v: a.wrong_count, c: "text-danger" },
                  { l: "Left blank", v: a.skipped_count },
                  { l: "Time taken", v: a.duration_seconds !== null ? formatDuration(a.duration_seconds) : "—" },
                ].map((s) => (
                  <div key={s.l}>
                    <dt className="text-[0.8125rem] text-muted">{s.l}</dt>
                    <dd className={cn("display mt-1 text-[1.625rem] font-bold tabular-nums", s.c)}>{s.v}</dd>
                  </div>
                ))}
              </dl>
              {isExam && a.percentile !== null && (
                <p className="mt-5 text-[0.75rem] leading-relaxed text-subtle">
                  Percentile compares you with everyone who has submitted this {a.mode === "event" ? "event" : "paper"} on Raynuc. It isn&apos;t an official merit position.
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                {counts.wrong > 0 && (
                  <Button onClick={() => { setFilter("wrong"); setPage(1); document.getElementById("review")?.scrollIntoView({ behavior: "smooth" }); }}>
                    Review {counts.wrong} wrong
                  </Button>
                )}
                {a.mode === "mock" ? (
                  <Button asChild variant="secondary"><Link href="/mocks">More grand tests <ArrowRight /></Link></Button>
                ) : a.mode === "adaptive" ? (
                  <Button asChild variant="secondary"><Link href="/adaptive"><RotateCcw /> New adaptive test</Link></Button>
                ) : a.mode === "practice" ? (
                  <Button asChild variant="secondary"><Link href="/practice"><RotateCcw /> Practise again</Link></Button>
                ) : null}
                <Button asChild variant="ghost"><Link href="/progress"><BarChart3 /> Progress</Link></Button>
              </div>
            </div>
          </div>
        </Card>

        {a.sections && Object.keys(a.sections).length > 1 && (
          <section className="mt-10">
            <h2 className="text-[1.0625rem] font-semibold tracking-[-0.01em]">By section</h2>
            <Card className="mt-4 divide-y divide-line">
              {Object.entries(a.sections).map(([name, s]) => {
                const p = s.max ? Math.max(0, (s.score / s.max) * 100) : 0;
                return (
                  <div key={name} className="grid gap-3 px-5 py-4 sm:grid-cols-[200px_1fr_auto] sm:items-center sm:gap-6">
                    <p className="text-[0.9375rem] font-medium">{name}</p>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-3">
                      <motion.div className="h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: `${p}%` }} transition={{ duration: 0.8, delay: 0.3 }} />
                    </div>
                    <p className="flex gap-3 text-[0.8125rem] tabular-nums text-muted">
                      <span className="font-semibold text-fg">{s.score} / {s.max}</span>
                      <span className="text-success">{s.correct} right</span>
                      <span className="text-danger">{s.wrong} wrong</span>
                      <span>{s.skipped} blank</span>
                    </p>
                  </div>
                );
              })}
            </Card>
          </section>
        )}

        <section id="review" className="mt-12 scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-[1.0625rem] font-semibold tracking-[-0.01em]">Review your answers</h2>
              <p className="mt-1 text-sm text-muted">Answers and explanations are open now. Ask Raynuc about any question.</p>
            </div>
            <Segmented
              label="Filter questions"
              value={filter}
              onChange={(v) => { setFilter(v); setPage(1); }}
              options={(["all", "wrong", "skipped", "flagged", "correct"] as Filter[]).map((f) => ({
                value: f,
                label: (
                  <span className="capitalize">
                    {f === "skipped" ? "Blank" : f === "flagged" ? "For review" : f} <span className="ml-0.5 tabular-nums text-subtle">{counts[f]}</span>
                  </span>
                ),
              }))}
            />
          </div>

          {shown.length === 0 ? (
            <EmptyState className="mt-6" title="Nothing here" description="No questions match this filter." />
          ) : (
            <div className="mt-6 space-y-4">
              {shown.map((it) => {
                const wrong = !!it.selected_option && it.is_correct === false;
                return (
                  <Card key={it.question.id} className="p-5 sm:p-7">
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      {it.is_correct ? <Badge variant="success">Right</Badge> : wrong ? <Badge variant="danger">Wrong, you chose {it.selected_option}</Badge> : <Badge>Left blank</Badge>}
                      {it.section && <Badge variant="outline">{it.section.name}</Badge>}
                      {it.flagged && <Badge variant="warn">Marked for review</Badge>}
                    </div>
                    <QuestionView
                      question={it.question}
                      number={it.position}
                      selected={it.selected_option}
                      reveal={it.question.correct_option ? { correct: it.question.correct_option, selected: it.selected_option } : null}
                      disabled
                      shortcuts={false}
                      headerExtra={<><BookmarkButton questionId={it.question.id} /><ReportErrorButton questionId={it.question.id} /></>}
                    />
                    {it.question.explanation && (
                      <div className="mt-5 rounded-2xl bg-surface-2 p-4 sm:p-5">
                        <p className="mb-1.5 text-[0.8125rem] font-semibold">Explanation</p>
                        <MathText as="div" text={it.question.explanation} className="text-[0.9375rem] leading-relaxed text-fg" />
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button size="sm" variant={wrong ? "raynuc" : "soft"} onClick={() => openExplain(it, true)}>
                        <Sparkles /> Explain with Raynuc
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => openExplain(it, false)}>Ask a follow-up</Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {pages > 1 && (
            <nav aria-label="Review pages" className="mt-8 flex items-center justify-center gap-3">
              <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-[0.8125rem] tabular-nums text-muted">Page {page} of {pages}</span>
              <Button variant="secondary" size="sm" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</Button>
            </nav>
          )}
        </section>
      </AppPage>

      <RaynucPanel context={ctx} open={panelOpen} onOpenChange={setPanelOpen} explainNonce={nonce} />
    </div>
  );
}
