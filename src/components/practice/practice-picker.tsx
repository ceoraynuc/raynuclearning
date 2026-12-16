"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Layers, ListChecks, MinusCircle, Target, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import type { EntryTest, Subject } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { activeTarget, readPrep } from "@/lib/prep";
import { UniversityLogo } from "@/components/site/university-logo";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { Segmented } from "@/components/ui/tabs";
import { LimitNotice } from "@/components/quiz/limit-notice";
import { cn, nf } from "@/lib/utils";

const counts = [10, 20, 30];
const difficulties = [
  { value: "", label: "Any" },
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

function Chip({ active, onClick, children, className, disabled }: { active: boolean; onClick: () => void; children: React.ReactNode; className?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[0.8125rem] font-medium transition-colors disabled:opacity-40",
        active ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg",
        className,
      )}
    >
      {children}
    </button>
  );
}

function negLabel(t: EntryTest) {
  return t.negative_marking > 0 ? `−${t.negative_marking} per wrong` : "No negative marking";
}

function TestCard({ t, mine, onOpen }: { t: EntryTest; mine?: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "group flex items-center gap-3.5 rounded-2xl border bg-surface p-3.5 text-left transition-colors hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:p-4",
        mine ? "border-brand/50" : "border-line",
      )}
    >
      <UniversityLogo test={t} size="md" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-[0.9375rem] font-semibold tracking-[-0.01em]">{t.short_name}</span>
          {mine && <span className="shrink-0 rounded-md bg-brand-soft px-1.5 py-0.5 text-[0.6875rem] font-semibold text-brand">Yours</span>}
        </span>
        <span className="mt-0.5 block truncate text-[0.8125rem] text-muted">
          {t.total_mcqs} MCQs · {t.duration_minutes} min · {t.negative_marking > 0 ? `−${t.negative_marking} per wrong` : "no negative"}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-fg" />
    </button>
  );
}

function SubjectRow({ s, active, mine, topicId, onSubject, onTopic }: { s: Subject; active: boolean; mine?: boolean; topicId: number | null; onSubject: () => void; onTopic: (id: number | null) => void }) {
  return (
    <div className={cn("rounded-2xl border bg-surface transition-colors", active ? "border-brand" : "border-line")}>
      <button type="button" aria-expanded={active} onClick={onSubject} className="flex w-full items-center gap-3.5 p-4 text-left">
        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", active ? "border-brand bg-brand text-brand-fg" : "border-line-strong")}>
          {active && <Check className="size-3.5" strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[0.9375rem] font-semibold">
            {s.name}
            {mine && <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-[0.6875rem] font-semibold text-brand">In your plan</span>}
          </span>
          <span className="text-[0.8125rem] text-muted">{nf.format(s.questions_count)} questions in {s.topics.length} topics</span>
        </span>
        <ChevronRight className={cn("size-4 text-subtle transition", active && "rotate-90")} />
      </button>
      {active && (
        <div className="flex flex-wrap gap-2 border-t border-line p-4">
          <Chip active={!topicId} onClick={() => onTopic(null)}>All topics</Chip>
          {s.topics.map((t) => (
            <Chip key={t.id} active={topicId === t.id} onClick={() => onTopic(t.id)} disabled={t.questions_count === 0}>
              {t.name}
              <span className={cn("tabular-nums", topicId === t.id ? "text-white/70" : "text-subtle")}>{t.questions_count}</span>
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
}

export function PracticePicker() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { status, user } = useAuth();
  const prepTarget = activeTarget(readPrep(user ?? null));
  const testId = Number(sp.get("test")) || null;
  const subjectId = Number(sp.get("subject")) || null;
  const topicId = Number(sp.get("topic")) || null;
  const [view, setView] = useState<"university" | "subject">(subjectId || topicId ? "subject" : "university");
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState("");
  const [unseen, setUnseen] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<unknown>(null);

  const testsQ = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests });
  const subjectsQ = useQuery({ queryKey: ["subjects"], queryFn: api.subjects });
  const test = testsQ.data?.find((t) => t.id === testId) || null;
  const testDetailQ = useQuery({ queryKey: ["entry-test", test?.slug], queryFn: () => api.entryTest(test!.slug), enabled: !!test });

  const resolvedSubjectId = useMemo(() => {
    if (subjectId) return subjectId;
    if (topicId && subjectsQ.data) return subjectsQ.data.find((s) => s.topics.some((t) => t.id === topicId))?.id ?? null;
    return null;
  }, [subjectId, topicId, subjectsQ.data]);

  // Open on the student's own university the first time, so their choices show straight away.
  const defaulted = useRef(false);
  useEffect(() => {
    if (defaulted.current || !testsQ.data || !prepTarget) return;
    defaulted.current = true;
    if (sp.get("test") || sp.get("subject") || sp.get("topic") || sp.get("all")) return;
    const mineTest = testsQ.data.find((t) => t.slug === prepTarget.test);
    if (mineTest) router.replace(`${pathname}?test=${mineTest.id}`, { scroll: false });
  }, [testsQ.data, prepTarget, sp, router, pathname]);
  const mySubjects = new Set(prepTarget?.subjects ?? []);

  const allowed = test && testDetailQ.data ? new Set(testDetailQ.data.subjects.map((s) => s.id)) : null;
  const subjects = (subjectsQ.data || []).filter((s) => !allowed || allowed.has(s.id)).sort((a, b) => Number(mySubjects.has(b.slug)) - Number(mySubjects.has(a.slug)));
  const subject = (subjectsQ.data || []).find((s) => s.id === resolvedSubjectId) || null;
  const topic = subject?.topics.find((t) => t.id === topicId) || null;
  const available = topic ? topic.questions_count : subject ? subject.questions_count : subjects.reduce((a, s) => a + s.questions_count, 0);

  const setParam = (patch: Record<string, number | null>) => {
    if (!("all" in patch)) patch = { ...patch, all: null };
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, String(v));
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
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

  if (testsQ.isError || subjectsQ.isError)
    return <ErrorState error={testsQ.error || subjectsQ.error} onRetry={() => { void testsQ.refetch(); void subjectsQ.refetch(); }} />;

  const showSubjects = view === "subject" || !!test;
  const sessionTitle = topic ? topic.name : subject ? subject.name : test ? `${test.short_name} mix` : "Mixed practice";

  return (
    <div className="space-y-6 pb-36 lg:pb-0">
      {/* Quick starts */}
      <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
        <Link href="/sprint" className="group flex min-w-[15rem] snap-start items-center gap-3.5 rounded-2xl bg-brand p-4 text-brand-fg transition-colors hover:bg-brand-hover sm:min-w-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15"><Zap className="size-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Timed sprint</span>
            <span className="block text-[0.8125rem] text-white/75">30 questions in 20 minutes</span>
          </span>
          <ArrowRight className="size-4 opacity-70 transition group-hover:translate-x-0.5" />
        </Link>
        <Link href="/adaptive" className="group flex min-w-[15rem] snap-start items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:min-w-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Target className="size-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Adaptive test</span>
            <span className="block text-[0.8125rem] text-muted">Aimed at your weak topics</span>
          </span>
          <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
        </Link>
        <Link href="/mocks" className="group flex min-w-[15rem] snap-start items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:min-w-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-fg"><Layers className="size-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Grand tests</span>
            <span className="block text-[0.8125rem] text-muted">Full papers, real pattern</span>
          </span>
          <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {test ? (
              <button type="button" onClick={() => router.replace(`${pathname}?all=1`, { scroll: false })} className="flex items-center gap-1 text-[0.9375rem] font-semibold text-brand hover:underline">
                <ChevronLeft className="size-4" /> All universities
              </button>
            ) : (
              <Segmented
                label="Browse practice"
                value={view}
                onChange={(v) => setView(v)}
                options={[
                  { value: "university", label: "By university" },
                  { value: "subject", label: "By subject" },
                ]}
              />
            )}
            <p className="text-[0.8125rem] text-muted">{nf.format(available)} questions available</p>
          </div>

          {test && (
            <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3.5">
                <UniversityLogo test={test} size="md" />
                <div className="min-w-0">
                  <p className="display text-[1.25rem] font-bold leading-tight">{test.short_name}</p>
                  <p className="truncate text-[0.8125rem] text-muted">{test.university}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-muted">
                <span className="flex items-center gap-1.5"><ListChecks className="size-4" /> {test.total_mcqs} questions</span>
                <span className="flex items-center gap-1.5"><Clock className="size-4" /> {test.duration_minutes} min</span>
                <span className="flex items-center gap-1.5"><MinusCircle className="size-4" /> {negLabel(test)}</span>
              </div>
            </div>
          )}

          {!showSubjects ? (
            testsQ.isLoading ? (
              <div className="grid gap-2.5 sm:grid-cols-2">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[...(testsQ.data ?? [])].sort((a, b) => Number(b.slug === prepTarget?.test) - Number(a.slug === prepTarget?.test)).map((t) => <TestCard key={t.id} t={t} mine={t.slug === prepTarget?.test} onOpen={() => setParam({ test: t.id, subject: null, topic: null, all: null })} />)}
              </div>
            )
          ) : subjectsQ.isLoading || (test && testDetailQ.isLoading) ? (
            <div className="space-y-2.5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[4.5rem] rounded-2xl" />)}</div>
          ) : (
            <div className="space-y-2.5">
              {subjects.map((s) => (
                <SubjectRow
                  key={s.id}
                  s={s}
                  active={resolvedSubjectId === s.id}
                  mine={mySubjects.has(s.slug)}
                  topicId={topicId}
                  onSubject={() => setParam({ subject: resolvedSubjectId === s.id ? null : s.id, topic: null })}
                  onTopic={(id) => setParam({ subject: s.id, topic: id })}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="hidden lg:sticky lg:top-6 lg:block lg:self-start">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-[0.8125rem] font-medium text-muted">Your session</p>
            <p className="display mt-1 text-[1.375rem] font-bold leading-tight">{sessionTitle}</p>
            <p className="mt-1 text-[0.8125rem] text-muted">{nf.format(available)} questions to draw from</p>

            <div className="mt-5 space-y-4 border-t border-line pt-5">
              <div>
                <p className="mb-2 text-[0.8125rem] font-medium">Questions</p>
                <Segmented label="Number of questions" value={String(count)} onChange={(v) => setCount(Number(v))} options={counts.map((c) => ({ value: String(c), label: String(c) }))} className="w-full [&>button]:flex-1" />
              </div>
              <div>
                <p className="mb-2 text-[0.8125rem] font-medium">Difficulty</p>
                <Segmented label="Difficulty" value={difficulty} onChange={setDifficulty} options={difficulties} className="w-full [&>button]:flex-1" />
              </div>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-[0.8125rem] font-medium">
                Only questions I haven&apos;t seen
                <input type="checkbox" checked={unseen} onChange={(e) => setUnseen(e.target.checked)} className="peer sr-only" />
                <span aria-hidden className="relative h-6 w-10 shrink-0 rounded-full bg-surface-3 transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-4" />
              </label>
            </div>

            <Button className="mt-6 w-full" size="lg" onClick={start} loading={starting} disabled={available === 0}>
              {status === "authenticated" ? "Start practice" : "Log in to start"}
            </Button>
            <p className="mt-3 text-center text-[0.75rem] text-subtle">Instant feedback and an explanation after each answer.</p>
            {startError ? (
              <div className="mt-4">
                <LimitNotice error={startError} />
                {!(startError as { code?: string }).code?.match(/plan_limit_reached|pro_required/) && (
                  <p className="text-sm text-danger" role="alert">{(startError as Error).message}</p>
                )}
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      {/* Phone: the session settings live in a compact bar above the tab bar. */}
      <div className="fixed inset-x-0 bottom-[var(--tabbar-h)] z-30 border-t border-line bg-bg/95 px-4 pb-3 pt-2.5 backdrop-blur-xl lg:hidden">
        <div className="mb-2 flex items-center gap-2">
          <Segmented label="Number of questions" value={String(count)} onChange={(v) => setCount(Number(v))} options={counts.map((c) => ({ value: String(c), label: String(c) }))} className="w-[7.25rem] shrink-0 [&>button]:flex-1 [&>button]:px-0" />
          <Segmented label="Difficulty" value={difficulty} onChange={setDifficulty} options={difficulties.map((d) => ({ ...d, label: d.label === "Medium" ? "Med" : d.label }))} className="min-w-0 flex-1 [&>button]:flex-1 [&>button]:px-0" />
        </div>
        <Button className="w-full" size="lg" onClick={start} loading={starting} disabled={available === 0}>
          {status === "authenticated" ? `Start ${count}: ${sessionTitle}` : "Log in to start"}
        </Button>
        {startError ? <div className="mt-2"><LimitNotice error={startError} /></div> : null}
      </div>
    </div>
  );
}
