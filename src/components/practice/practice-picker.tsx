"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Layers, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { LimitNotice } from "@/components/quiz/limit-notice";
import { cn, nf } from "@/lib/utils";

const counts = [10, 20, 30];
const difficulties = [
  { v: "", l: "Any" },
  { v: "easy", l: "Easy" },
  { v: "medium", l: "Medium" },
  { v: "hard", l: "Hard" },
];

function Chip({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm transition",
        active ? "border-ink bg-ink text-ink-fg" : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg",
        className,
      )}
    >
      {children}
    </button>
  );
}

function StepLabel({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="mb-3 flex items-baseline gap-3">
      <span className="font-mono text-xs text-subtle">0{n}</span>
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {hint && <span className="text-xs text-subtle">{hint}</span>}
    </div>
  );
}

export function PracticePicker() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAuth();
  const testId = Number(sp.get("test")) || null;
  const subjectId = Number(sp.get("subject")) || null;
  const topicId = Number(sp.get("topic")) || null;
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState("");
  const [unseen, setUnseen] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<unknown>(null);

  const testsQ = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests });
  const subjectsQ = useQuery({ queryKey: ["subjects"], queryFn: api.subjects });
  const test = testsQ.data?.find((t) => t.id === testId) || null;
  const testDetailQ = useQuery({ queryKey: ["entry-test", test?.slug], queryFn: () => api.entryTest(test!.slug), enabled: !!test });

  // A topic link (?topic=) without a subject: find its subject.
  const resolvedSubjectId = useMemo(() => {
    if (subjectId) return subjectId;
    if (topicId && subjectsQ.data) return subjectsQ.data.find((s) => s.topics.some((t) => t.id === topicId))?.id ?? null;
    return null;
  }, [subjectId, topicId, subjectsQ.data]);

  const allowedSubjectIds = testDetailQ.data ? new Set(testDetailQ.data.subjects.map((s) => s.id)) : null;
  const subjects = (subjectsQ.data || []).filter((s) => !allowedSubjectIds || allowedSubjectIds.has(s.id));
  const subject = subjects.find((s) => s.id === resolvedSubjectId) || null;
  const topic = subject?.topics.find((t) => t.id === topicId) || null;
  const available = topic ? topic.questions_count : subject ? subject.questions_count : subjects.reduce((a, s) => a + s.questions_count, 0);

  const setParam = (patch: Record<string, number | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, String(v));
      else next.delete(k);
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const start = async () => {
    if (status !== "authenticated") {
      router.push(`/login?next=${encodeURIComponent(`${pathname}?${sp.toString()}`)}`);
      return;
    }
    setStarting(true);
    setStartError(null);
    try {
      const a = await api.startPractice({
        entry_test_id: testId || undefined,
        subject_id: resolvedSubjectId || undefined,
        topic_id: topicId || undefined,
        difficulty: difficulty || undefined,
        count,
        unseen_only: unseen || undefined,
      });
      router.push(`/practice/session/${a.id}`);
    } catch (e) {
      setStartError(e);
      setStarting(false);
    }
  };

  if (testsQ.isError || subjectsQ.isError) return <ErrorState className="mt-8" error={testsQ.error || subjectsQ.error} onRetry={() => { void testsQ.refetch(); void subjectsQ.refetch(); }} />;

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-10">
        <section>
          <StepLabel n={1} title="Entry test" hint="optional — filters subjects to the test's pattern" />
          {testsQ.isLoading ? (
            <Skeleton className="h-9 w-full" />
          ) : (
            <div className="flex flex-wrap gap-2">
              <Chip active={!testId} onClick={() => setParam({ test: null })}>All tests</Chip>
              {testsQ.data?.map((t) => (
                <Chip key={t.id} active={testId === t.id} onClick={() => setParam({ test: t.id, subject: null, topic: null })}>{t.short_name}</Chip>
              ))}
            </div>
          )}
        </section>

        <section>
          <StepLabel n={2} title="Subject" />
          {subjectsQ.isLoading || (test && testDetailQ.isLoading) ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map((s) => {
                const active = resolvedSubjectId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setParam({ subject: active ? null : s.id, topic: null })}
                    className={cn(
                      "flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition",
                      active ? "border-ink bg-surface ring-1 ring-ink" : "border-line bg-surface hover:border-line-strong",
                    )}
                  >
                    <div>
                      <p className="font-medium">{s.name}</p>
                      <p className="mt-1 text-xs text-muted">{nf.format(s.questions_count)} MCQs · {s.topics.length} topics</p>
                    </div>
                    <span className={cn("grid size-5 place-items-center rounded-full border", active ? "border-ink bg-ink text-ink-fg" : "border-line-strong")}>
                      {active && <Check className="size-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {subject && (
          <section>
            <StepLabel n={3} title="Topic" hint="optional" />
            <div className="flex flex-wrap gap-2">
              <Chip active={!topicId} onClick={() => setParam({ topic: null })}>All {subject.name}</Chip>
              {subject.topics.map((t) => (
                <Chip key={t.id} active={topicId === t.id} onClick={() => setParam({ subject: subject.id, topic: t.id })} className={t.questions_count === 0 ? "opacity-50" : ""}>
                  {t.name} <span className="ml-1 font-mono text-[11px] opacity-60">{t.questions_count}</span>
                </Chip>
              ))}
            </div>
          </section>
        )}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Card className="p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">Your session</p>
          <p className="mt-3 text-lg font-semibold leading-snug">
            {topic ? topic.name : subject ? `All of ${subject.name}` : test ? `${test.short_name} subjects` : "Mixed practice"}
          </p>
          <p className="mt-1 text-sm text-muted">{nf.format(available)} questions available</p>

          <div className="mt-5 space-y-4">
            <div>
              <p className="mb-2 text-xs font-medium text-muted">Questions</p>
              <div className="flex gap-2">{counts.map((c) => <Chip key={c} active={count === c} onClick={() => setCount(c)}>{c}</Chip>)}</div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-muted">Difficulty</p>
              <div className="flex flex-wrap gap-2">{difficulties.map((d) => <Chip key={d.v} active={difficulty === d.v} onClick={() => setDifficulty(d.v)}>{d.l}</Chip>)}</div>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input type="checkbox" checked={unseen} onChange={(e) => setUnseen(e.target.checked)} className="size-4 accent-[var(--ink)]" />
              Only questions I haven&apos;t seen
            </label>
          </div>

          <Button className="mt-6 w-full" size="lg" onClick={start} loading={starting} disabled={available === 0}>
            {status === "authenticated" ? "Start practice" : "Log in to start"} <ArrowRight />
          </Button>
          {startError ? (
            <div className="mt-4">
              <LimitNotice error={startError} />
              {!(startError as { code?: string }).code?.match(/plan_limit_reached|pro_required/) && (
                <p className="text-sm text-danger" role="alert">{(startError as Error).message}</p>
              )}
            </div>
          ) : null}
        </Card>

        <div className="mt-4 grid gap-3">
          <Link href="/adaptive" className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong">
            <Target className="size-5 text-muted" />
            <div className="flex-1">
              <p className="text-sm font-medium">Adaptive test</p>
              <p className="text-xs text-muted">Weighted toward your weakest topics</p>
            </div>
            <ArrowRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
          </Link>
          <Link href="/mocks" className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong">
            <Layers className="size-5 text-muted" />
            <div className="flex-1">
              <p className="text-sm font-medium">University mocks</p>
              <p className="text-xs text-muted">Full timed papers on the real pattern</p>
            </div>
            <ArrowRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
          </Link>
          <p className="flex items-center gap-2 px-1 text-xs text-subtle"><Sparkles className="size-3.5" /> Raynuc AI is available while you practise.</p>
        </div>
      </aside>
    </div>
  );
}
