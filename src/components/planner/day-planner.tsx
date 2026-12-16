"use client";

import { CalendarCheck2, ChevronLeft, ChevronRight, ClipboardCopy, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { PlannerOccurrence } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/states";
import { BlockDetailDialog } from "./block-detail";
import { BlockFormDialog, type BlockDraft } from "./block-form";
import {
  dayLabel, fmtHours, fromMin, mondayOf, parseYmd, shiftDay, todayYmd, useOccurrences, usePlannerActions, usePlannerStats,
} from "./lib";
import { Timeline } from "./timeline";

export function PlanTabs() {
  const pathname = usePathname();
  const tabs = [
    { href: "/plan", label: "Day" },
    { href: "/plan/week", label: "Week" },
    { href: "/plan/habits", label: "Habits" },
    { href: "/study-plan", label: "Suggested" },
  ];
  return (
    <nav aria-label="Plan views" className="no-scrollbar mb-6 flex max-w-full overflow-x-auto rounded-2xl bg-surface-2 p-1 sm:inline-flex">
      {tabs.map((t) => {
        const on = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={cn("shrink-0 rounded-xl px-3.5 py-2 text-[0.875rem] font-bold transition sm:px-5", on ? "bg-surface text-fg shadow-soft" : "text-muted hover:text-fg")}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Planned vs done study time (breaks don't count). */
export function PlannedVsDone({ planned, done, className, label = "Study time" }: { planned: number; done: number; className?: string; label?: string }) {
  const pctDone = planned > 0 ? Math.min(100, Math.round((done / planned) * 100)) : 0;
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums text-muted"><b className="text-fg">{fmtHours(done)}</b> done of {fmtHours(planned)} planned</span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-valuenow={pctDone} aria-valuemin={0} aria-valuemax={100} aria-label={`${label}: ${pctDone}% done`}>
        <div className="h-full rounded-full bg-success transition-[width] duration-500" style={{ width: `${pctDone}%` }} />
      </div>
    </div>
  );
}

export function usePlannerDialogs() {
  const [detail, setDetail] = useState<PlannerOccurrence | null>(null);
  const [form, setForm] = useState<{ block?: PlannerOccurrence | null; draft?: BlockDraft | null } | null>(null);
  const dialogs = (
    <>
      <BlockDetailDialog
        block={detail}
        onClose={() => setDetail(null)}
        onEdit={(b) => {
          setDetail(null);
          setForm({ block: b });
        }}
      />
      <BlockFormDialog open={!!form} onOpenChange={(o) => !o && setForm(null)} block={form?.block} draft={form?.draft} />
    </>
  );
  return {
    dialogs,
    open: setDetail,
    create: (draft: BlockDraft) => setForm({ draft }),
  };
}

export function DayPlanner() {
  const [date, setDate] = useState(todayYmd);
  const today = todayYmd();
  const q = useOccurrences(date, date);
  const stats = usePlannerStats(date, date);
  const actions = usePlannerActions();
  const d = usePlannerDialogs();
  const monday = mondayOf(date);
  const strip = Array.from({ length: 7 }, (_, i) => shiftDay(monday, i));
  const day = stats.data?.days[0];

  const addAt = (startMin: number) => d.create({ date, start: fromMin(startMin), end: fromMin(Math.min(startMin + 60, 23 * 60 + 59)) });
  const nextSlot = () => {
    const last = (q.data ?? []).reduce((m, b) => Math.max(m, Number(b.end_time.slice(0, 2)) * 60 + Number(b.end_time.slice(3))), 0);
    const n = new Date();
    const fromNow = date === today ? Math.ceil((n.getHours() * 60 + n.getMinutes()) / 30) * 30 : 16 * 60;
    return Math.min(Math.max(last, fromNow), 22 * 60);
  };

  return (
    <div>
      {/* date bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Previous day" onClick={() => setDate(shiftDay(date, -1))}><ChevronLeft /></Button>
          <h2 className="min-w-0 px-1 text-[1.25rem] font-bold tracking-tight sm:text-[1.375rem]" aria-live="polite">{dayLabel(date, today)}</h2>
          <Button variant="ghost" size="icon" aria-label="Next day" onClick={() => setDate(shiftDay(date, 1))}><ChevronRight /></Button>
          {date !== today && <Button variant="soft" size="sm" onClick={() => setDate(today)}>Today</Button>}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => actions.copy.mutate({ from: shiftDay(date, -1), to: date })} loading={actions.copy.isPending}>
            <ClipboardCopy /> Copy yesterday
          </Button>
          <Button size="sm" onClick={() => addAt(nextSlot())}><Plus /> Add block</Button>
        </div>
      </div>

      {/* week strip */}
      <div className="mb-5 grid grid-cols-7 gap-1.5" role="group" aria-label="Pick a day">
        {strip.map((s) => {
          const on = s === date;
          const dt = parseYmd(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => setDate(s)}
              aria-pressed={on}
              aria-label={dt.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
              className={cn(
                "flex flex-col items-center rounded-2xl py-2 transition",
                on ? "bg-brand text-brand-fg shadow-soft" : s === today ? "bg-brand-soft text-brand" : "bg-surface text-fg ring-1 ring-line hover:bg-surface-2",
              )}
            >
              <span className={cn("text-[0.6875rem] font-semibold", on ? "text-white/80" : "text-muted")}>{dt.toLocaleDateString("en-GB", { weekday: "short" })}</span>
              <span className="text-[1.0625rem] font-bold tabular-nums">{dt.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <Card className="overflow-hidden p-3 sm:p-4">
          {q.isPending ? (
            <div className="space-y-3 p-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : q.isError ? (
            <ErrorState error={q.error} onRetry={() => q.refetch()} />
          ) : (
            <>
              {q.data.length === 0 && (
                <div className="mb-3 flex flex-col items-start gap-3 rounded-2xl bg-brand-soft p-4 sm:flex-row sm:items-center">
                  <CalendarCheck2 className="size-6 shrink-0 text-brand" />
                  <p className="text-[0.875rem]"><b>Nothing planned yet.</b> Tap an hour below to add a block, or copy yesterday&apos;s plan.</p>
                </div>
              )}
              <Timeline days={[date]} items={q.data} onOpen={d.open} onCreate={(_dt, m) => addAt(m)} />
            </>
          )}
        </Card>

        <aside className="space-y-4">
          <Card className="p-5">
            <PlannedVsDone planned={day?.planned_minutes ?? 0} done={day?.done_minutes ?? 0} />
            <p className="mt-3 text-[0.8125rem] text-muted">
              {day ? `${day.done_blocks} of ${day.blocks} block${day.blocks === 1 ? "" : "s"} done.` : " "}{" "}
              {day && day.blocks > 0 && day.done_blocks === day.blocks ? "Every block done. Brilliant day!" : day && day.done_blocks > 0 ? "Keep it going." : ""}
            </p>
          </Card>
          <Card variant="muted" className="p-5 text-[0.8125rem] leading-relaxed text-muted">
            <p className="mb-1 font-semibold text-fg">Tips</p>
            <p>Tap a block to mark it done, start its practice, move it or change its length. On a computer you can also drag blocks and their bottom edge.</p>
          </Card>
        </aside>
      </div>
      {d.dialogs}
    </div>
  );
}
