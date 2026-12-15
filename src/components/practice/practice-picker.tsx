"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Layers, ListChecks, MinusCircle, Target, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { EntryTest, Subject } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition disabled:opacity-40",
        active ? "bg-brand text-brand-fg shadow-sm" : "bg-surface text-muted ring-1 ring-line hover:text-fg hover:ring-line-strong",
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

function TestCard({ t, onOpen }: { t: EntryTest; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex flex-col rounded-[20px] bg-surface p-4 text-left shadow-sm ring-1 ring-line transition hover:shadow-soft hover:ring-line-strong focus-visible:ring-2 focus-visible:ring-brand sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-11 min-w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft px-2 text-[12px] font-bold tracking-tight text-brand">
          {t.short_name.split(/[\s-]/)[0].slice(0, 5)}
        </span>
        <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-fg" />
      </div>
      <p className="mt-3 text-[15px] font-semibold tracking-[-0.01em] sm:mt-4 sm:text-[17px]">{t.short_name}</p>
      <p className="mt-0.5 line-clamp-2 hidden min-h-[2.5rem] text-[13px] leading-snug text-muted sm:block">{t.university}</p>
      <dl className="mt-3 grid grid-cols-3 gap-1 border-t border-line pt-3 sm:mt-4 sm:gap-2 sm:pt-3.5">
        <div>
          <dt className="text-[11px] text-subtle"><span className="sm:hidden">MCQs</span><span className="hidden sm:inline">Questions</span></dt>
          <dd className="text-sm font-semibold tabular-nums">{t.total_mcqs}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-subtle">Min</dt>
          <dd className="text-sm font-semibold tabular-nums">{t.duration_minutes}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-subtle">Neg.</dt>
          <dd className={cn("text-sm font-semibold tabular-nums", t.negative_marking > 0 && "text-danger")}>{t.negative_marking > 0 ? `−${t.negative_marking}` : "None"}</dd>
        </div>
      </dl>
    </button>
  );
}

function SubjectRow({ s, active, topicId, onSubject, onTopic }: { s: Subject; active: boolean; topicId: number | null; onSubject: () => void; onTopic: (id: number | null) => void }) {
  return (
    <div className={cn("rounded-[20px] bg-surface shadow-sm ring-1 transition", active ? "ring-2 ring-brand" : "ring-line")}>
      <button type="button" aria-expanded={active} onClick={onSubject} className="flex w-full items-center gap-4 p-4 text-left sm:p-5">
        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full ring-1", active ? "bg-brand text-brand-fg ring-brand" : "ring-line-strong")}>
          {active && <Check className="size-3.5" strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">{s.name}</span>
          <span className="text-[13px] text-muted">{nf.format(s.questions_count)} questions in {s.topics.length} topics</span>
        </span>
        <ChevronRight className={cn("size-4 text-subtle transition", active && "rotate-90")} />
      </button>
      {active && (
        <div className="flex flex-wrap gap-2 border-t border-line px-4 py-4 sm:px-5">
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
  const { status } = useAuth();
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

  const allowed = test && testDetailQ.data ? new Set(testDetailQ.data.subjects.map((s) => s.id)) : null;
  const subjects = (subjectsQ.data || []).filter((s) => !allowed || allowed.has(s.id));
  const subject = (subjectsQ.data || []).find((s) => s.id === resolvedSubjectId) || null;
  const topic = subject?.topics.find((t) => t.id === topicId) || null;
  const available = topic ? topic.questions_count : subject ? subject.questions_count : subjects.reduce((a, s) => a + s.questions_count, 0);

  const setParam = (patch: Record<string, number | null>) => {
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
    <div className={cn("space-y-8", (test || subject) && "pb-20 lg:pb-0")}>
      {/* Quick starts */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Link href="/sprint" className="group relative flex items-center gap-4 overflow-hidden rounded-[20px] bg-brand p-5 text-brand-fg shadow-soft transition hover:bg-brand-hover">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/15"><Zap className="size-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Timed sprint</span>
            <span className="block text-[13px] text-white/75">30 questions in 20 minutes</span>
          </span>
          <ArrowRight className="size-4 opacity-70 transition group-hover:translate-x-0.5" />
        </Link>
        <Link href="/adaptive" className="group flex items-center gap-4 rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-line transition hover:ring-line-strong">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"><Target className="size-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Adaptive test</span>
            <span className="block text-[13px] text-muted">Aimed at your weak topics</span>
          </span>
          <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
        </Link>
        <Link href="/mocks" className="group flex items-center gap-4 rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-line transition hover:ring-line-strong">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface-2 text-fg"><Layers className="size-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Grand tests</span>
            <span className="block text-[13px] text-muted">Full papers, real pattern</span>
          </span>
          <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {test ? (
              <button type="button" onClick={() => setParam({ test: null, subject: null, topic: null })} className="flex items-center gap-1 text-[15px] font-semibold text-brand hover:underline">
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
            <p className="text-[13px] text-muted">{nf.format(available)} questions available</p>
          </div>

          {test && (
            <Card variant="muted" className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="display text-[24px] font-bold">{test.short_name}</p>
                <p className="text-[13px] text-muted">{test.university}</p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
                <span className="flex items-center gap-1.5"><ListChecks className="size-4" /> {test.total_mcqs} questions</span>
                <span className="flex items-center gap-1.5"><Clock className="size-4" /> {test.duration_minutes} min</span>
                <span className="flex items-center gap-1.5"><MinusCircle className="size-4" /> {negLabel(test)}</span>
              </div>
            </Card>
          )}

          {!showSubjects ? (
            testsQ.isLoading ? (
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-[20px]" />)}</div>
            ) : (
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                {testsQ.data?.map((t) => <TestCard key={t.id} t={t} onOpen={() => setParam({ test: t.id, subject: null, topic: null })} />)}
              </div>
            )
          ) : subjectsQ.isLoading || (test && testDetailQ.isLoading) ? (
            <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-[20px]" />)}</div>
          ) : (
            <div className="space-y-3">
              {subjects.map((s) => (
                <SubjectRow
                  key={s.id}
                  s={s}
                  active={resolvedSubjectId === s.id}
                  topicId={topicId}
                  onSubject={() => setParam({ subject: resolvedSubjectId === s.id ? null : s.id, topic: null })}
                  onTopic={(id) => setParam({ subject: s.id, topic: id })}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <Card variant="raised" className="p-5">
            <p className="text-[13px] font-medium text-muted">Your session</p>
            <p className="display mt-1 text-[22px] font-bold leading-tight">{sessionTitle}</p>
            <p className="mt-1 text-[13px] text-muted">{nf.format(available)} questions to draw from</p>

            <div className="mt-5 space-y-4 border-t border-line pt-5">
              <div>
                <p className="mb-2 text-[13px] font-medium">Questions</p>
                <Segmented label="Number of questions" value={String(count)} onChange={(v) => setCount(Number(v))} options={counts.map((c) => ({ value: String(c), label: String(c) }))} className="w-full [&>button]:flex-1" />
              </div>
              <div>
                <p className="mb-2 text-[13px] font-medium">Difficulty</p>
                <Segmented label="Difficulty" value={difficulty} onChange={setDifficulty} options={difficulties} className="w-full [&>button]:flex-1" />
              </div>
              <label className="flex cursor-pointer items-center justify-between gap-3 text-[13px] font-medium">
                Only questions I haven&apos;t seen
                <input type="checkbox" checked={unseen} onChange={(e) => setUnseen(e.target.checked)} className="peer sr-only" />
                <span aria-hidden className="relative h-6 w-10 shrink-0 rounded-full bg-surface-3 transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:after:translate-x-4" />
              </label>
            </div>

            <Button className="mt-6 w-full" size="lg" onClick={start} loading={starting} disabled={available === 0}>
              {status === "authenticated" ? "Start practice" : "Log in to start"}
            </Button>
            <p className="mt-3 text-center text-[12px] text-subtle">Instant feedback and an explanation after each answer.</p>
            {startError ? (
              <div className="mt-4">
                <LimitNotice error={startError} />
                {!(startError as { code?: string }).code?.match(/plan_limit_reached|pro_required/) && (
                  <p className="text-sm text-danger" role="alert">{(startError as Error).message}</p>
                )}
              </div>
            ) : null}
          </Card>
        </aside>
      </div>

      {(test || subject) && (
        <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 px-4 pb-2 lg:hidden">
          <Button className="w-full shadow-lift" size="lg" onClick={start} loading={starting} disabled={available === 0}>
            {status === "authenticated" ? `Start ${count} questions: ${sessionTitle}` : "Log in to start"}
          </Button>
        </div>
      )}
    </div>
  );
}
