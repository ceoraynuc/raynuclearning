"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronRight, CircleDashed, Crosshair, Layers, Target, Trophy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Attempt } from "@/lib/api/types";
import { attemptHref } from "@/components/dashboard/dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Segmented } from "@/components/ui/tabs";
import { cn, formatDateTime, pct } from "@/lib/utils";

type Mode = "all" | "practice" | "adaptive" | "mock" | "event";
const modes: { value: Mode; label: string }[] = [
  { value: "all", label: "All" },
  { value: "practice", label: "Practice" },
  { value: "adaptive", label: "Adaptive" },
  { value: "mock", label: "Grand tests" },
  { value: "event", label: "Events" },
];
const modeMeta: Record<Attempt["mode"], { label: string; icon: React.ElementType }> = {
  practice: { label: "Practice", icon: Target },
  adaptive: { label: "Adaptive", icon: Crosshair },
  mock: { label: "Grand test", icon: Layers },
  event: { label: "Event", icon: Trophy },
};

export function HistoryList() {
  const [mode, setMode] = useState<Mode>("all");
  const [page, setPage] = useState(1);
  const q = useQuery({
    queryKey: ["attempts", mode, page],
    queryFn: () => api.attempts({ mode: mode === "all" ? undefined : mode, page }),
    placeholderData: (prev) => prev,
  });
  const rows = q.data?.data ?? [];
  const meta = q.data?.meta;

  return (
    <div>
      <Segmented label="Filter by type" value={mode} onChange={(v) => { setMode(v); setPage(1); }} options={modes} />

      <div className="mt-5">
        {q.isError ? (
          <ErrorState error={q.error} onRetry={() => q.refetch()} />
        ) : q.isLoading ? (
          <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[72px] rounded-2xl" />)}</div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={CircleDashed}
            title={mode === "all" ? "Nothing here yet" : `No ${modes.find((m) => m.value === mode)?.label.toLowerCase()} yet`}
            description="Your sessions and papers show up here as soon as you start one."
            action={<Button asChild><Link href="/practice">Start practising</Link></Button>}
          />
        ) : (
          <Card className="divide-y divide-line overflow-hidden">
            {rows.map((a) => {
              const M = modeMeta[a.mode];
              const submitted = a.status === "submitted";
              const percent = a.max_score ? Math.max(0, ((a.score ?? 0) / a.max_score) * 100) : null;
              return (
                <Link key={a.id} href={attemptHref(a)} className="group flex items-center gap-4 px-4 py-3.5 transition hover:bg-surface-2/60 sm:px-5">
                  <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", a.mode === "mock" || a.mode === "event" ? "bg-brand-soft text-brand" : "bg-surface-2 text-muted")}>
                    <M.icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[0.9375rem] font-semibold">{a.title}</span>
                      {!submitted && <Badge variant="warn">In progress</Badge>}
                    </span>
                    <span className="mt-0.5 flex flex-wrap gap-x-3 text-[0.8125rem] text-muted">
                      <span>{M.label}</span>
                      <span>{formatDateTime(a.started_at)}</span>
                      <span>{a.total_questions} questions</span>
                      {a.entry_test && <span>{a.entry_test.short_name}</span>}
                    </span>
                  </span>
                  {submitted ? (
                    <span className="hidden text-right sm:block">
                      <span className="display block text-[1.375rem] font-bold tabular-nums">
                        {a.score ?? 0}<span className="text-[0.9375rem] font-semibold text-subtle">/{a.max_score ?? a.total_questions}</span>
                      </span>
                      <span className="text-[0.75rem] text-muted">
                        {pct(a.accuracy)} accuracy{a.percentile !== null ? `, P${Math.round(a.percentile)}` : ""}
                      </span>
                    </span>
                  ) : (
                    <span className="hidden text-[0.8125rem] font-semibold text-brand sm:block">Resume</span>
                  )}
                  {submitted && percent !== null && (
                    <span className="hidden w-20 md:block" aria-hidden>
                      <span className="block h-1.5 overflow-hidden rounded-full bg-surface-3"><span className="block h-full rounded-full bg-brand" style={{ width: `${percent}%` }} /></span>
                    </span>
                  )}
                  <ChevronRight className="size-4 shrink-0 text-subtle transition group-hover:translate-x-0.5" />
                </Link>
              );
            })}
          </Card>
        )}
      </div>

      {meta && meta.last_page > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center justify-between">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Newer</Button>
          <span className="text-[0.8125rem] text-muted">Page {meta.current_page} of {meta.last_page}</span>
          <Button variant="secondary" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Older</Button>
        </nav>
      )}
    </div>
  );
}
