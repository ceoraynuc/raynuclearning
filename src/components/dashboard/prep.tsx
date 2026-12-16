"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ChevronRight, FileText, GraduationCap, Layers, Pencil, Plus, Route } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { PrepProfile } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { daysUntil } from "@/lib/onboarding";
import { activeTarget, buildSyllabusPlan, readDoneTopics, readPrep, storePrepLocally } from "@/lib/prep";
import { cn } from "@/lib/utils";
import { UniversityLogo } from "@/components/site/university-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** The student's choices, shown at the top of Today, with a switcher when they prep for more than one university. */
export function PrepBar() {
  const { user, setUser } = useAuth();
  const tests = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests, staleTime: 10 * 60_000 });
  const subjects = useQuery({ queryKey: ["subjects"], queryFn: api.subjects, staleTime: 10 * 60_000 });
  const [prep, setPrep] = useState<PrepProfile | null>(() => readPrep(user));
  const t = activeTarget(prep);

  if (!user) return null;
  if (!t) {
    return (
      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand"><GraduationCap className="size-5" /></span>
          <div>
            <p className="font-semibold">Tell us what you&apos;re preparing for</p>
            <p className="text-[0.875rem] text-muted">University, field, subjects and round. Takes about 20 seconds.</p>
          </div>
        </div>
        <Button asChild><Link href="/welcome?add=1">Set up my prep</Link></Button>
      </Card>
    );
  }

  const test = tests.data?.find((x) => x.slug === t.test);
  const left = daysUntil(t.test_date);
  const names = t.subjects.map((s) => subjects.data?.find((x) => x.slug === s)?.name ?? s);

  const switchTo = async (i: number) => {
    if (!prep) return;
    const next = { ...prep, active: i };
    setPrep(next);
    storePrepLocally(user.id, next);
    try {
      setUser(await api.updateMe({ prep: next, test_date: next.targets[i].test_date }));
    } catch {
      /* kept on this device */
    }
  };

  return (
    <section aria-label="Your prep" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      {prep && prep.targets.length > 1 && (
        <div className="-mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 no-scrollbar" role="tablist" aria-label="Universities you're preparing for">
          {prep.targets.map((x, i) => {
            const tt = tests.data?.find((y) => y.slug === x.test);
            const on = i === prep.active;
            return (
              <button
                key={x.test}
                role="tab"
                aria-selected={on}
                onClick={() => switchTo(i)}
                className={cn(
                  "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border pl-1 pr-3.5 text-[0.875rem] font-semibold transition-colors",
                  on ? "border-brand bg-brand-soft text-brand" : "border-line text-muted hover:text-fg",
                )}
              >
                {tt && <UniversityLogo test={tt} size="sm" className="size-8 rounded-full" />}
                {tt?.short_name ?? x.test}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          {test && <UniversityLogo test={test} size="lg" />}
          <div className="min-w-0">
            <p className="text-[0.8125rem] font-semibold text-muted">Preparing for</p>
            <p className="truncate text-[1.125rem] font-bold tracking-[-0.01em]">
              {test?.short_name ?? t.test}
              {t.field && <span className="font-medium text-muted">, {t.field}</span>}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {names.map((n) => (
                <span key={n} className="rounded-md bg-surface-2 px-2 py-0.5 text-[0.75rem] font-semibold text-muted">{n}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {t.round && (
            <span className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-3.5 text-[0.875rem] font-semibold">
              <CalendarDays className="size-4 text-brand" />
              {t.round}
              {left !== null && left >= 0 && <span className="font-medium text-muted">{left === 0 ? "today" : `in ${left} day${left === 1 ? "" : "s"}`}</span>}
            </span>
          )}
          <Button asChild variant="secondary" size="sm" className="h-10"><Link href={`/welcome?add=1&edit=${t.test}`}><Pencil /> Change</Link></Button>
          <Button asChild variant="soft" size="sm" className="h-10"><Link href="/welcome?add=1"><Plus /> Add university</Link></Button>
        </div>
      </div>
    </section>
  );
}

/** Results shaped by the student's choices: their subjects, their test's grand tests and the round plan. */
export function ForYourChoices({ className }: { className?: string }) {
  const { user } = useAuth();
  const prep = useMemo(() => readPrep(user), [user]);
  const t = activeTarget(prep);
  const detail = useQuery({ queryKey: ["entry-test", t?.test], queryFn: () => api.entryTest(t!.test), enabled: !!t, staleTime: 10 * 60_000 });
  const subjects = useQuery({ queryKey: ["subjects"], queryFn: api.subjects, staleTime: 10 * 60_000 });
  if (!user || !t) return null;

  const mine = t.subjects.map((s) => subjects.data?.find((x) => x.slug === s)).filter((s): s is NonNullable<typeof s> => !!s);
  const plan = t.test_date && subjects.data ? buildSyllabusPlan(subjects.data, t.subjects, t.test_date) : [];
  const done = new Set(readDoneTopics(user.id, t.test));
  const total = plan.reduce((n, w) => n + w.topics.length, 0);
  const finished = plan.reduce((n, w) => n + w.topics.filter((x) => done.has(x.id)).length, 0);
  const thisWeek = plan[0];
  const mocks = detail.data?.mocks.slice(0, 3) ?? [];

  return (
    <div className={cn("grid gap-4 lg:grid-cols-12 [&>*]:min-w-0", className)}>
      <Card className="p-5 sm:p-6 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[0.9375rem] font-semibold"><Route className="size-4 text-muted" /> Your syllabus plan</h2>
          <Link href="/study-plan" className="flex items-center text-[0.8125rem] font-semibold text-brand hover:underline">Open plan <ChevronRight className="size-4" /></Link>
        </div>
        {plan.length ? (
          <>
            <div className="flex items-end justify-between gap-4">
              <p className="text-[0.9375rem] text-muted">
                <span className="display text-[2rem] font-bold text-fg tabular-nums">{finished}</span> of {total} topics done, {plan.length} week{plan.length === 1 ? "" : "s"} to {t.round ?? "test day"}
              </p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-3"><div className="h-full rounded-full bg-brand" style={{ width: `${total ? Math.max(2, (finished / total) * 100) : 0}%` }} /></div>
            {thisWeek && thisWeek.topics.length > 0 && (
              <div className="mt-5">
                <p className="text-[0.8125rem] font-semibold text-muted">This week</p>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {thisWeek.topics.slice(0, 6).map((x) => (
                    <li key={x.id}>
                      <Link href={`/practice?topic=${x.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-[0.875rem] hover:bg-surface-2">
                        <span className={cn("size-2 shrink-0 rounded-full", done.has(x.id) ? "bg-success" : "bg-line-strong")} />
                        <span className="min-w-0 flex-1 truncate font-medium">{x.name}</span>
                        <span className="shrink-0 text-[0.75rem] text-subtle">{x.subject}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <p className="text-[0.9375rem] text-muted">Add the test date for your round and we&apos;ll split your syllabus into weeks. <Link href={`/welcome?add=1&edit=${t.test}`} className="font-semibold text-brand hover:underline">Add the date</Link></p>
        )}
      </Card>

      <Card className="p-5 sm:p-6 lg:col-span-5">
        <h2 className="mb-3 flex items-center gap-2 text-[0.9375rem] font-semibold"><Layers className="size-4 text-muted" /> Practise your subjects</h2>
        <ul className="-mx-2">
          {mine.map((s) => (
            <li key={s.id}>
              <Link href={`/practice?subject=${s.id}`} className="group flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-surface-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-semibold">{s.name}</span>
                  <span className="block text-[0.8125rem] text-muted">{s.topics.length} topics, {s.questions_count} questions</span>
                </span>
                <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
        {mocks.length > 0 && (
          <>
            <h3 className="mb-1 mt-4 flex items-center gap-2 border-t border-line pt-4 text-[0.875rem] font-semibold"><FileText className="size-4 text-muted" /> {detail.data?.short_name} grand tests</h3>
            <ul className="-mx-2">
              {mocks.map((m) => (
                <li key={m.id}>
                  <Link href={`/mocks/${m.slug}`} className="flex items-center gap-3 rounded-lg px-2 py-2 text-[0.875rem] hover:bg-surface-2">
                    <span className="min-w-0 flex-1 truncate font-medium">{m.title}</span>
                    <span className="shrink-0 text-[0.75rem] text-subtle">{m.questions_count} Qs{m.is_pro ? ", Pro" : ""}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}
