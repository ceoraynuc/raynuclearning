"use client";

import { ArrowRight, CalendarPlus, Check, ChevronRight, Flame, Play, Sprout } from "lucide-react";
import Link from "next/link";
import type { PlannerOccurrence } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PlannedVsDone, usePlannerDialogs } from "@/components/planner/day-planner";
import { CheckInButton, encouragement } from "@/components/planner/habits";
import {
  blockColor, canPractise, colorClass, fmtTime, todayYmd, toMin, typeMeta, useHabits, useNow, useOccurrences, usePlannerActions, usePlannerStats,
  useStartBlockPractice,
} from "@/components/planner/lib";

/** The block happening now, else the next one still to come today. */
export function currentOrNext(list: PlannerOccurrence[] | undefined, now: number) {
  const open = (list ?? []).filter((b) => b.status === "planned" && b.type !== "break");
  return open.find((b) => toMin(b.start_time) <= now && now < toMin(b.end_time)) ?? open.find((b) => toMin(b.start_time) > now) ?? null;
}

export function TodayPlanCard({ className }: { className?: string }) {
  const today = todayYmd();
  const q = useOccurrences(today, today);
  const stats = usePlannerStats(today, today);
  const now = useNow();
  const actions = usePlannerActions();
  const practice = useStartBlockPractice();
  const d = usePlannerDialogs();
  const day = stats.data?.days[0];

  return (
    <Card className={cn("flex flex-col p-5 sm:p-6", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[1.125rem] font-bold tracking-tight">Today&apos;s plan</h2>
        <Link href="/plan" className="flex items-center text-[0.875rem] font-bold text-brand hover:underline">Open planner <ChevronRight className="size-4" /></Link>
      </div>
      {q.isPending ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : !q.data?.length ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-3 rounded-2xl bg-surface-2 p-5">
          <p className="font-semibold">No blocks planned for today.</p>
          <p className="text-[0.875rem] text-muted">Give your day a shape: a practice hour, a short break, some revision.</p>
          <Button size="sm" onClick={() => d.create({ date: today, start: "16:00", end: "17:00", type: "practice" })}><CalendarPlus /> Plan today</Button>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {q.data.map((b) => {
              const M = typeMeta[b.type];
              const c = colorClass[blockColor(b)];
              const current = b.status === "planned" && toMin(b.start_time) <= now && now < toMin(b.end_time);
              const past = toMin(b.end_time) <= now;
              return (
                <li key={`${b.id}${b.date}`} className={cn("flex items-center gap-3 rounded-2xl p-2.5 pr-3 transition", current ? "bg-brand-soft ring-2 ring-brand" : "bg-surface-2/60", b.status === "skipped" && "opacity-50")}>
                  <button
                    type="button"
                    aria-label={b.status === "done" ? `${b.title}: done. Undo` : `Mark ${b.title} done`}
                    aria-pressed={b.status === "done"}
                    onClick={() => actions.status.mutate({ id: b.id, date: b.date, status: b.status === "done" ? "planned" : "done" })}
                    className={cn("grid size-9 shrink-0 place-items-center rounded-full transition active:scale-90", b.status === "done" ? "bg-success text-white" : cn("ring-2 ring-line-strong hover:ring-success", c.chip))}
                  >
                    {b.status === "done" ? <Check className="size-5" strokeWidth={3} /> : <M.icon className="size-4" />}
                  </button>
                  <button type="button" className="min-w-0 flex-1 text-left" onClick={() => d.open(b)}>
                    <span className={cn("block truncate text-[0.9375rem] font-bold", b.status === "done" && "text-muted line-through")}>{b.title}</span>
                    <span className="block text-[0.7812rem] text-muted">
                      {fmtTime(b.start_time)} – {fmtTime(b.end_time)}
                      {current ? <b className="ml-1.5 text-brand">Now</b> : past && b.status === "planned" ? <span className="ml-1.5">(earlier)</span> : null}
                    </span>
                  </button>
                  {canPractise(b) && b.status === "planned" && (
                    <Button size="sm" variant={current ? "primary" : "soft"} onClick={() => practice.start(b)} loading={practice.busyId === b.id} aria-label={`Start practice for ${b.title}`}>
                      <Play /> <span className="hidden sm:inline">Start</span>
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
          <PlannedVsDone className="mt-5" planned={day?.planned_minutes ?? 0} done={day?.done_minutes ?? 0} />
        </>
      )}
      {d.dialogs}
    </Card>
  );
}

export function TodayHabitsCard({ className }: { className?: string }) {
  const q = useHabits("active");
  const list = q.data ?? [];
  const due = list.filter((h) => h.stats.due_today || h.stats.today_done);
  const done = due.filter((h) => h.stats.today_done).length;
  return (
    <Card className={cn("p-5 sm:p-6", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[1.125rem] font-bold tracking-tight">Habits {due.length > 0 && <span className="ml-1 text-[0.875rem] font-semibold text-muted">{done}/{due.length} today</span>}</h2>
        <Link href="/plan/habits" className="flex items-center text-[0.875rem] font-bold text-brand hover:underline">All habits <ChevronRight className="size-4" /></Link>
      </div>
      {q.isPending ? (
        <Skeleton className="h-16" />
      ) : list.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl bg-surface-2 p-5 sm:flex-row sm:items-center">
          <Sprout className="size-6 text-success" />
          <p className="flex-1 text-[0.875rem] text-muted">One small daily habit, like 20 MCQs a day, beats a big plan you can&apos;t keep.</p>
          <Button asChild size="sm" variant="secondary"><Link href="/plan/habits">Add a habit</Link></Button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {(due.length ? due : list).map((h) => (
            <li key={h.id} className="flex items-center gap-3 rounded-2xl bg-surface-2/60 p-3" data-habit={h.name}>
              <CheckInButton habit={h} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.9375rem] font-bold">{h.name}</p>
                <p className="truncate text-[0.7812rem] text-muted" data-streak={h.stats.current_streak} title={encouragement(h)}>
                  <Flame className={cn("-mt-0.5 mr-1 inline size-3.5", h.stats.current_streak > 0 ? "text-pl-orange" : "")} />
                  <b className="text-fg">{h.stats.current_streak} {h.stats.streak_unit}{h.stats.current_streak === 1 ? "" : "s"}</b>. {encouragement(h)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function PlanLink() {
  return (
    <Link href="/plan" className="inline-flex items-center gap-1 text-[0.875rem] font-bold text-brand hover:underline">
      Plan your day <ArrowRight className="size-4" />
    </Link>
  );
}
