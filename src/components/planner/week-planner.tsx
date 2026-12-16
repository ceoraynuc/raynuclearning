"use client";

import { Check, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/states";
import { PlannedVsDone, usePlannerDialogs } from "./day-planner";
import { blockColor, colorClass, fmtHours, fmtTime, fromMin, mondayOf, parseYmd, shiftDay, todayYmd, typeMeta, useOccurrences, usePlannerStats } from "./lib";
import { Timeline } from "./timeline";

export function WeekPlanner() {
  const today = todayYmd();
  const [monday, setMonday] = useState(() => mondayOf(today));
  const sunday = shiftDay(monday, 6);
  const days = Array.from({ length: 7 }, (_, i) => shiftDay(monday, i));
  const q = useOccurrences(monday, sunday);
  const stats = usePlannerStats(monday, sunday);
  const d = usePlannerDialogs();
  const range = `${parseYmd(monday).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${parseYmd(sunday).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
  const maxPlanned = Math.max(60, ...(stats.data?.days.map((x) => x.planned_minutes) ?? [0]));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Previous week" onClick={() => setMonday(shiftDay(monday, -7))}><ChevronLeft /></Button>
          <h2 className="px-1 text-[1.25rem] font-bold tracking-tight sm:text-[1.375rem]" aria-live="polite">{monday === mondayOf(today) ? "This week" : range}</h2>
          <Button variant="ghost" size="icon" aria-label="Next week" onClick={() => setMonday(shiftDay(monday, 7))}><ChevronRight /></Button>
          {monday !== mondayOf(today) && <Button variant="soft" size="sm" onClick={() => setMonday(mondayOf(today))}>This week</Button>}
        </div>
        <Button size="sm" onClick={() => d.create({ date: today >= monday && today <= sunday ? today : monday, start: "16:00", end: "17:00" })}><Plus /> Add block</Button>
      </div>

      {/* planned vs done per day */}
      <Card className="mb-5 p-5">
        <PlannedVsDone planned={stats.data?.planned_minutes ?? 0} done={stats.data?.done_minutes ?? 0} label="This week's study time" />
        <div className="mt-5 grid grid-cols-7 gap-2" aria-label="Planned and done hours per day">
          {days.map((day) => {
            const s = stats.data?.days.find((x) => x.date === day);
            const ph = ((s?.planned_minutes ?? 0) / maxPlanned) * 64;
            const dh = ((s?.done_minutes ?? 0) / maxPlanned) * 64;
            return (
              <div key={day} className="flex flex-col items-center gap-1.5" title={`${fmtHours(s?.done_minutes ?? 0)} done of ${fmtHours(s?.planned_minutes ?? 0)}`}>
                <div className="relative flex h-16 w-full max-w-9 items-end overflow-hidden rounded-lg bg-surface-2">
                  <div className="absolute inset-x-0 bottom-0 rounded-lg bg-brand-soft" style={{ height: ph }} />
                  <div className="absolute inset-x-0 bottom-0 rounded-lg bg-success" style={{ height: dh }} />
                </div>
                <span className={cn("text-[0.6875rem] font-semibold", day === today ? "text-brand" : "text-muted")}>{parseYmd(day).toLocaleDateString("en-GB", { weekday: "narrow" })}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 flex gap-4 text-[0.75rem] text-muted">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand-soft ring-1 ring-brand/30" /> Planned</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-success" /> Done</span>
        </p>
      </Card>

      {q.isPending ? (
        <Skeleton className="h-96" />
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : (
        <>
          {/* desktop: time grid */}
          <Card className="hidden overflow-hidden p-3 md:block">
            <div className="ml-14 grid grid-cols-7 pb-2">
              {days.map((day) => (
                <div key={day} className={cn("text-center", day === today && "text-brand")}>
                  <p className="text-[0.75rem] font-semibold text-muted">{parseYmd(day).toLocaleDateString("en-GB", { weekday: "short" })}</p>
                  <p className="text-[1.125rem] font-bold tabular-nums">{parseYmd(day).getDate()}</p>
                </div>
              ))}
            </div>
            <Timeline days={days} items={q.data} hourPx={52} compact onOpen={d.open} onCreate={(date, m) => d.create({ date, start: fromMin(m), end: fromMin(Math.min(m + 60, 1439)) })} />
          </Card>

          {/* phone: agenda */}
          <div className="space-y-3 md:hidden">
            {days.map((day) => {
              const list = q.data.filter((b) => b.date === day);
              return (
                <Card key={day} className={cn("p-4", day === today && "ring-2 ring-brand/40")}>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="font-bold">{parseYmd(day).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" })}{day === today && <span className="ml-2 text-[0.75rem] text-brand">Today</span>}</p>
                    <Button variant="ghost" size="icon-sm" aria-label={`Add a block on ${parseYmd(day).toLocaleDateString("en-GB", { weekday: "long" })}`} onClick={() => d.create({ date: day, start: "16:00", end: "17:00" })}><Plus /></Button>
                  </div>
                  {list.length === 0 ? (
                    <p className="text-[0.8125rem] text-subtle">Free day</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {list.map((b) => {
                        const M = typeMeta[b.type];
                        return (
                          <li key={`${b.id}${b.date}`}>
                            <button type="button" onClick={() => d.open(b)} className={cn("flex w-full items-center gap-2.5 rounded-xl border-l-4 px-3 py-2 text-left", colorClass[blockColor(b)].block, b.status === "skipped" && "opacity-50")}>
                              {b.status === "done" ? <Check className="size-4 shrink-0" strokeWidth={3} /> : <M.icon className="size-4 shrink-0" />}
                              <span className={cn("min-w-0 flex-1 truncate text-[0.875rem] font-bold", b.status === "done" && "line-through")}>{b.title}</span>
                              <span className="shrink-0 text-[0.75rem] font-medium tabular-nums opacity-80">{fmtTime(b.start_time)}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}
      {d.dialogs}
    </div>
  );
}
