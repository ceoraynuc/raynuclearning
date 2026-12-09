"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowRight, BarChart3, CheckCircle2, Clock, MinusCircle, RotateCcw, Sparkles, Trophy, XCircle } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { Attempt, AttemptItem } from "@/lib/api/types";
import { QuestionView } from "@/components/quiz/question-view";
import { BookmarkButton, ReportErrorButton } from "@/components/quiz/question-actions";
import { RaynucPanel, type RaynucContext } from "@/components/raynuc/raynuc-panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MathText } from "@/components/ui/math-text";
import { Container } from "@/components/ui/section";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, formatDateTime, formatDuration, pct } from "@/lib/utils";

type Filter = "all" | "wrong" | "skipped" | "flagged" | "correct";
const PAGE = 10;

function ScoreRing({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="size-36 -rotate-90" aria-hidden>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--border)" strokeWidth="8" />
      <motion.circle
        cx="60" cy="60" r={r} fill="none" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - v / 100) }}
        transition={{ duration: 1, ease: "easeOut" }}
      />
    </svg>
  );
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

  if (q.isError) return <Container className="py-16"><ErrorState error={q.error} onRetry={() => q.refetch()} /></Container>;
  if (!a) {
    return (
      <Container className="py-10" aria-busy="true">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="mt-6 h-64 w-full rounded-2xl" />
      </Container>
    );
  }
  if (a.status !== "submitted") {
    const href = a.mode === "mock" || a.mode === "event" ? `/exam/${a.id}` : `/practice/session/${a.id}`;
    return (
      <Container className="py-16">
        <EmptyState title="This attempt is still in progress" description="Finish and submit it to see your results." action={<Button asChild><Link href={href}>Continue</Link></Button>} />
      </Container>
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
      label: [it.question.subject?.name, it.question.topic?.name].filter(Boolean).join(" · "),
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

  return (
    <div className={cn("transition-[padding] duration-300", panelOpen && "sm:pr-[400px]")}>
      <Container className="pb-24 pt-8 sm:pt-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">
          {a.mode === "mock" ? "Mock result" : a.mode === "event" ? "Event result" : a.mode === "adaptive" ? "Adaptive test result" : "Practice result"}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{a.title}</h1>
        <p className="mt-2 text-sm text-muted">Submitted {formatDateTime(a.submitted_at)}{a.entry_test ? ` · ${a.entry_test.short_name}` : ""}</p>

        <div className="mt-8 grid gap-4 lg:grid-cols-[auto_1fr]">
          <Card className="flex items-center gap-6 p-6">
            <div className="relative">
              <ScoreRing value={percent} />
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="font-display text-4xl leading-none tabular-nums">{a.score ?? 0}</p>
                  <p className="mt-1 text-xs text-muted">of {a.max_score ?? a.total_questions}</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted">Accuracy</p>
                <p className="text-xl font-semibold tabular-nums">{pct(a.accuracy)}</p>
              </div>
              {isExam && (
                <div>
                  <p className="flex items-center gap-1 text-xs text-muted"><Trophy className="size-3" /> Percentile</p>
                  <p className="text-xl font-semibold tabular-nums">{a.percentile !== null ? pct(a.percentile) : "—"}</p>
                </div>
              )}
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { l: "Correct", v: a.correct_count, i: CheckCircle2, c: "text-success" },
              { l: "Wrong", v: a.wrong_count, i: XCircle, c: "text-danger" },
              { l: "Skipped", v: a.skipped_count, i: MinusCircle, c: "text-muted" },
              { l: "Time taken", v: a.duration_seconds !== null ? formatDuration(a.duration_seconds) : "—", i: Clock, c: "text-muted" },
            ].map((s) => (
              <Card key={s.l} className="p-4">
                <p className="flex items-center gap-1.5 text-xs text-muted"><s.i className={cn("size-3.5", s.c)} /> {s.l}</p>
                <p className="mt-2 font-display text-3xl tabular-nums">{s.v}</p>
              </Card>
            ))}
            {isExam && a.percentile !== null && (
              <p className="col-span-full text-xs text-subtle">
                Percentile compares your score with everyone who submitted this {a.mode === "event" ? "event" : "mock"} on Raynuc — it isn&apos;t an official merit position.
              </p>
            )}
          </div>
        </div>

        {a.sections && Object.keys(a.sections).length > 1 && (
          <Card className="mt-6 overflow-hidden">
            <div className="border-b border-line px-5 py-4"><h2 className="font-semibold">Section breakdown</h2></div>
            <div className="divide-y divide-line">
              {Object.entries(a.sections).map(([name, s]) => {
                const p = s.max ? Math.max(0, (s.score / s.max) * 100) : 0;
                return (
                  <div key={name} className="grid gap-2 px-5 py-3.5 sm:grid-cols-[1fr_2fr_auto] sm:items-center sm:gap-6">
                    <p className="text-sm font-medium">{name}</p>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                      <motion.div className="h-full rounded-full bg-ink" initial={{ width: 0 }} animate={{ width: `${p}%` }} transition={{ duration: 0.8 }} />
                    </div>
                    <p className="font-mono text-xs text-muted tabular-nums">
                      {s.score}/{s.max} · <span className="text-success">{s.correct} right</span> · <span className="text-danger">{s.wrong} wrong</span> · {s.skipped} skipped
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild><Link href="/dashboard"><BarChart3 /> Dashboard</Link></Button>
          {a.mode === "mock" ? (
            <Button asChild variant="secondary"><Link href="/mocks">More mocks <ArrowRight /></Link></Button>
          ) : a.mode === "adaptive" ? (
            <Button asChild variant="secondary"><Link href="/adaptive"><RotateCcw /> New adaptive test</Link></Button>
          ) : a.mode === "practice" ? (
            <Button asChild variant="secondary"><Link href="/practice"><RotateCcw /> Practise again</Link></Button>
          ) : null}
          {counts.wrong > 0 && (
            <Button variant="ghost" onClick={() => { setFilter("wrong"); setPage(1); document.getElementById("review")?.scrollIntoView({ behavior: "smooth" }); }}>
              Review {counts.wrong} wrong
            </Button>
          )}
        </div>

        <section id="review" className="mt-14 scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Review answers</h2>
              <p className="mt-1 text-sm text-muted">Correct answers and explanations are open now — ask Raynuc about any question.</p>
            </div>
            <Tabs value={filter} onValueChange={(v) => { setFilter(v as Filter); setPage(1); }}>
              <TabsList>
                {(["all", "wrong", "skipped", "flagged", "correct"] as Filter[]).map((f) => (
                  <TabsTrigger key={f} value={f} className="capitalize">{f} <span className="ml-1 font-mono text-[11px] opacity-60">{counts[f]}</span></TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {shown.length === 0 ? (
            <EmptyState className="mt-6" title={`No ${filter} questions`} />
          ) : (
            <div className="mt-6 space-y-4">
              {shown.map((it) => {
                const wrong = !!it.selected_option && it.is_correct === false;
                return (
                  <Card key={it.question.id} className="p-5 sm:p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      {it.is_correct ? <Badge variant="success">Correct</Badge> : wrong ? <Badge variant="danger">Wrong · you chose {it.selected_option}</Badge> : <Badge>Skipped</Badge>}
                      {it.section && <Badge variant="outline">{it.section.name}</Badge>}
                      {it.flagged && <Badge variant="warn">Flagged</Badge>}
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
                      <div className="mt-5 rounded-xl bg-surface-2/70 p-4">
                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Explanation</p>
                        <MathText as="div" text={it.question.explanation} className="text-[15px] leading-relaxed" />
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button size="sm" variant={wrong ? "primary" : "secondary"} onClick={() => openExplain(it, true)}>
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
            <nav aria-label="Review pages" className="mt-6 flex items-center justify-center gap-2">
              <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="px-2 font-mono text-xs text-muted">{page} / {pages}</span>
              <Button variant="secondary" size="sm" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</Button>
            </nav>
          )}
        </section>
      </Container>

      <RaynucPanel context={ctx} open={panelOpen} onOpenChange={setPanelOpen} explainNonce={nonce} />
    </div>
  );
}
