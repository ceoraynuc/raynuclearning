"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Layers, Target, Timer } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { api } from "@/lib/api/client";
import type { StudyNext, TopicStat } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/states";
import { cn } from "@/lib/utils";

type Task =
  | { kind: "topic"; title: string; detail: string; href: string; minutes: number }
  | { kind: "sprint"; title: string; detail: string; href: string; minutes: number }
  | { kind: "paper"; title: string; detail: string; href: string; minutes: number };

const icons = { topic: Target, sprint: Timer, paper: Layers };

/** Spread the weakest topics across seven days: two focus topics a day, a sprint every third day, a full paper on day seven. */
function buildPlan(next: StudyNext | undefined, stats: TopicStat[] | undefined, start: Date) {
  const pool: { id: number; name: string; subject: string; subjectId?: number; why: string }[] = [];
  const seen = new Set<number>();
  for (const it of next?.items ?? []) {
    if (seen.has(it.topic.id)) continue;
    seen.add(it.topic.id);
    pool.push({ id: it.topic.id, name: it.topic.name, subject: it.subject.name, subjectId: it.subject.id, why: it.why });
  }
  for (const t of stats ?? []) {
    if (seen.has(t.topic.id) || t.mastery >= 75) continue;
    seen.add(t.topic.id);
    pool.push({ id: t.topic.id, name: t.topic.name, subject: t.subject.name, subjectId: t.subject.id, why: `${Math.round(t.accuracy)}% accuracy so far` });
  }
  return Array.from({ length: 7 }, (_, d) => {
    const date = new Date(start.getTime() + d * 86_400_000);
    const tasks: Task[] = [];
    for (let k = 0; k < 2 && pool.length; k++) {
      const t = pool[(d * 2 + k) % pool.length];
      tasks.push({ kind: "topic", title: t.name, detail: `${t.subject}. ${t.why}`, href: `/practice?${t.subjectId ? `subject=${t.subjectId}&` : ""}topic=${t.id}`, minutes: 20 });
    }
    if (d % 3 === 2) tasks.push({ kind: "sprint", title: "Timed sprint", detail: "20 questions against the clock, mixed topics", href: "/sprint", minutes: 14 });
    if (d === 6) tasks.push({ kind: "paper", title: "Full grand test", detail: "Sit a whole paper on your target test's pattern", href: "/mocks", minutes: 120 });
    return { date, tasks };
  });
}

export function StudyPlan() {
  const next = useQuery({ queryKey: ["analytics", "study-next"], queryFn: api.studyNext });
  const stats = useQuery({ queryKey: ["analytics", "topics"], queryFn: () => api.topicStats() });
  const start = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const plan = useMemo(() => buildPlan(next.data, stats.data, start), [next.data, stats.data, start]);

  if (next.isError) return <ErrorState error={next.error} onRetry={() => next.refetch()} />;
  if (next.isLoading || stats.isLoading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-[20px]" />)}</div>;

  const fresh = next.data?.reason === "not_enough_data";
  const totalMinutes = plan.reduce((n, d) => n + d.tasks.reduce((m, t) => m + t.minutes, 0), 0);

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[0.8125rem] text-muted">{fresh ? "Starter plan" : "Built from your weak topics"}</p>
          <p className="display mt-1 text-[1.75rem] font-bold">{Math.round(totalMinutes / 60)} hours across 7 days</p>
          <p className="mt-1 max-w-lg text-[0.875rem] text-muted">
            {fresh
              ? "You haven't practised enough yet for a personal plan, so this week samples topics you haven't touched. It sharpens after a few sessions."
              : "Each day pairs two of your weakest topics. Sprints keep you quick, and day seven is a full paper to measure the week."}
          </p>
        </div>
        <Button asChild size="lg" className="shrink-0"><Link href={plan[0].tasks[0]?.href ?? "/practice"}>Start today</Link></Button>
      </Card>

      <ol className="space-y-3">
        {plan.map(({ date, tasks }, i) => (
          <li key={i}>
            <Card className={cn("grid grid-cols-1 gap-4 p-4 sm:grid-cols-[120px_1fr] sm:p-5 [&>*]:min-w-0", i === 0 && "border-brand")}>
              <div>
                <p className="text-[0.9375rem] font-semibold">{i === 0 ? "Today" : i === 1 ? "Tomorrow" : date.toLocaleDateString("en-GB", { weekday: "long" })}</p>
                <p className="text-[0.8125rem] text-muted">{date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>
              </div>
              <ul className="space-y-2">
                {tasks.map((t, k) => {
                  const Icon = icons[t.kind];
                  return (
                    <li key={k}>
                      <Link href={t.href} className="group flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-surface-2">
                        <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", t.kind === "topic" ? "bg-surface-2 text-muted" : "bg-brand-soft text-brand")}>
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.875rem] font-semibold">{t.title}</span>
                          <span className="block truncate text-[0.7812rem] text-muted">{t.detail}</span>
                        </span>
                        <Badge>{t.minutes} min</Badge>
                      </Link>
                    </li>
                  );
                })}
                {tasks.length === 0 && (
                  <li className="flex items-center gap-2 px-2 py-1.5 text-[0.875rem] text-muted"><Check className="size-4" /> Rest day</li>
                )}
              </ul>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
