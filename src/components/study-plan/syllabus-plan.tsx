"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarClock, Check, FileCheck2, Repeat2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { daysUntil } from "@/lib/onboarding";
import { activeTarget, buildSyllabusPlan, readDoneTopics, readPrep, saveDoneTopics } from "@/lib/prep";
import { UniversityLogo } from "@/components/site/university-logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/**
 * The whole syllabus for the round the student is applying in, split into weeks up to the
 * test date: their chosen subjects' topics first, then revision and full papers at the end.
 * Ticking a topic is saved on this device.
 */
export function SyllabusPlan() {
  const { user } = useAuth();
  const t = activeTarget(readPrep(user ?? null));
  const tests = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests, staleTime: 10 * 60_000 });
  const subjects = useQuery({ queryKey: ["subjects"], queryFn: api.subjects, staleTime: 10 * 60_000 });
  const [done, setDone] = useState<Set<number>>(() => new Set(user && t ? readDoneTopics(user.id, t.test) : []));

  if (!user) return null;
  if (!t) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Get a plan for your round</p>
          <p className="text-[0.875rem] text-muted">Pick your university, subjects and the round you&apos;re applying in, and we&apos;ll split the syllabus into weeks.</p>
        </div>
        <Button asChild><Link href="/welcome?add=1">Set up my prep</Link></Button>
      </div>
    );
  }
  if (subjects.isLoading) return <Skeleton className="h-64 rounded-2xl" />;

  const test = tests.data?.find((x) => x.slug === t.test);
  const plan = t.test_date && subjects.data ? buildSyllabusPlan(subjects.data, t.subjects, t.test_date) : [];
  const total = plan.reduce((n, w) => n + w.topics.length, 0);
  const finished = plan.reduce((n, w) => n + w.topics.filter((x) => done.has(x.id)).length, 0);
  const left = daysUntil(t.test_date);

  const toggle = (id: number) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDone(next);
    saveDoneTopics(user.id, t.test, [...next]);
  };

  return (
    <section aria-labelledby="syllabus-title" className="space-y-4">
      <div className="flex flex-col gap-4 rounded-2xl bg-panel p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          {test && <UniversityLogo test={test} size="lg" />}
          <div>
            <p className="text-[0.8125rem] text-white/70">{test?.short_name ?? t.test}{t.field ? `, ${t.field}` : ""}{t.round ? ` · ${t.round}` : ""}</p>
            <h2 id="syllabus-title" className="display mt-0.5 text-[1.5rem] font-bold leading-tight">
              {plan.length ? `${finished} of ${total} topics done` : "Syllabus plan"}
            </h2>
            {left !== null && left >= 0 && <p className="mt-0.5 text-[0.875rem] text-white/75">{left} days to the test, {plan.length} week{plan.length === 1 ? "" : "s"} planned</p>}
          </div>
        </div>
        <Button asChild variant="secondary" className="shrink-0 border-white/30 bg-white text-[#1f4a3f] hover:bg-white/90">
          <Link href={`/welcome?add=1&edit=${t.test}`}>Change round or date</Link>
        </Button>
      </div>

      {plan.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-5 text-[0.9375rem] text-muted">
          Add your test date and we&apos;ll split the syllabus into weeks. <Link href={`/welcome?add=1&edit=${t.test}`} className="font-semibold text-brand hover:underline">Add the date</Link>
        </p>
      ) : (
        <ol className="space-y-2.5">
          {plan.map((w) => {
            const doneHere = w.topics.filter((x) => done.has(x.id)).length;
            const current = w.index === 1;
            return (
              <li key={w.index} className={cn("rounded-2xl border bg-surface p-4 sm:p-5", current ? "border-brand" : "border-line")}>
                <div className="flex items-center gap-3">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl text-[0.8125rem] font-bold tabular-nums", current ? "bg-brand text-brand-fg" : "bg-surface-2 text-muted")}>{w.index}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.9375rem] font-semibold">{current ? "This week" : `Week ${w.index}`}</p>
                    <p className="text-[0.8125rem] text-muted">{fmt(w.start)} to {fmt(w.end)}</p>
                  </div>
                  {w.kind === "learn" ? (
                    <span className="text-[0.8125rem] tabular-nums text-muted">{doneHere}/{w.topics.length}</span>
                  ) : (
                    <span className="flex items-center gap-1.5 rounded-lg bg-brand-soft px-2 py-1 text-[0.75rem] font-semibold text-brand">
                      {w.kind === "mock" ? <FileCheck2 className="size-3.5" /> : <Repeat2 className="size-3.5" />}
                      {w.kind === "mock" ? "Full papers" : "Revision"}
                    </span>
                  )}
                </div>
                {w.kind === "learn" ? (
                  <ul className="mt-3 grid gap-1 sm:grid-cols-2">
                    {w.topics.map((x) => (
                      <li key={x.id} className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 hover:bg-surface-2">
                        <button
                          type="button"
                          onClick={() => toggle(x.id)}
                          aria-pressed={done.has(x.id)}
                          aria-label={`${done.has(x.id) ? "Unmark" : "Mark"} ${x.name} as done`}
                          className={cn("grid size-5 shrink-0 place-items-center rounded-md border transition-colors", done.has(x.id) ? "border-success bg-success text-white" : "border-line-strong hover:border-fg/40")}
                        >
                          {done.has(x.id) && <Check className="size-3.5" strokeWidth={3} />}
                        </button>
                        <Link href={`/practice?topic=${x.id}`} className={cn("min-w-0 flex-1 truncate text-[0.875rem] font-medium hover:text-brand", done.has(x.id) && "text-muted line-through")}>{x.name}</Link>
                        <span className="shrink-0 text-[0.75rem] text-subtle">{x.subject}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 flex items-center gap-2 text-[0.875rem] text-muted">
                    <CalendarClock className="size-4" />
                    {w.kind === "mock"
                      ? <>Sit full grand tests in the real pattern. <Link href="/mocks" className="font-semibold text-brand hover:underline">Open grand tests</Link></>
                      : <>Go back over the topics you marked weak and run timed sprints. <Link href="/sprint" className="font-semibold text-brand hover:underline">Start a sprint</Link></>}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
