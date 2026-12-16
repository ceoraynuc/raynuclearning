"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api/client";
import { AvgTimeChart, DailyAccuracyChart, MasteryDistribution, QuestionsPerDayChart, ScoreHistoryChart, SubjectBars } from "@/components/dashboard/charts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { nf, pct } from "@/lib/utils";

function Panel({ title, note, children, className }: { title: string; note?: string; children: React.ReactNode; className?: string }) {
  return (
    <Card className={className}>
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <h2 className="text-[0.9375rem] font-semibold">{title}</h2>
        {note && <p className="mt-0.5 text-[0.8125rem] text-muted">{note}</p>}
      </div>
      <div className="p-3 sm:p-4">{children}</div>
    </Card>
  );
}

export function ProgressView() {
  const overview = useQuery({ queryKey: ["analytics", "overview"], queryFn: api.overview });
  const history = useQuery({ queryKey: ["analytics", "history"], queryFn: api.history });
  const subjects = useQuery({ queryKey: ["analytics", "subjects"], queryFn: api.subjectStats });
  const topics = useQuery({ queryKey: ["analytics", "topics"], queryFn: () => api.topicStats() });

  if (overview.isError) return <ErrorState error={overview.error} onRetry={() => overview.refetch()} />;
  if (overview.isLoading || history.isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-[20px]" />)}
      </div>
    );
  }
  const o = overview.data!;
  if (o.questions_answered === 0) {
    return (
      <EmptyState
        title="Your progress starts with your first answer"
        description="Practise a topic or take a timed sprint. Charts for scores, accuracy and time fill in as you go."
        action={<Button asChild><Link href="/sprint">Start a timed sprint</Link></Button>}
      />
    );
  }
  const h = history.data;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[20px] bg-line shadow-sm ring-1 ring-line sm:grid-cols-4">
        {[
          { l: "Questions answered", v: nf.format(o.questions_answered) },
          { l: "Accuracy", v: pct(o.accuracy) },
          { l: "Time per question", v: `${Math.round(o.avg_time_per_question_seconds)}s` },
          { l: "Papers submitted", v: nf.format(o.mocks_taken) },
        ].map((s) => (
          <div key={s.l} className="bg-surface p-4 sm:p-5">
            <p className="text-[0.8125rem] font-medium text-muted">{s.l}</p>
            <p className="display mt-1.5 text-[1.875rem] font-bold tabular-nums">{s.v}</p>
          </div>
        ))}
      </div>

      <Panel title="Score history" note="Grand tests, events and adaptive tests, as a percentage of the paper's marks.">
        {h && h.exams.length ? <ScoreHistoryChart exams={h.exams} height={260} /> : <p className="px-2 py-10 text-center text-sm text-muted">Submit a grand test or adaptive test to start this chart.</p>}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Daily accuracy" note="Share of answers you got right each day.">
          {h ? <DailyAccuracyChart daily={h.daily} /> : null}
        </Panel>
        <Panel title="Questions per day">
          {h ? <QuestionsPerDayChart daily={h.daily} /> : null}
        </Panel>
        <Panel title="Accuracy by subject">
          {subjects.data ? <SubjectBars subjects={subjects.data} className="px-2 py-2" /> : <Skeleton className="h-40" />}
        </Panel>
        <Panel title="Seconds per question" note="Lower is faster. Entry tests usually allow 40 to 70 seconds.">
          {h ? <AvgTimeChart daily={h.daily} /> : null}
        </Panel>
      </div>

      <Panel title="Topic mastery" note="How many of the topics you've practised sit in each mastery band.">
        {topics.data ? <MasteryDistribution topics={topics.data} /> : <Skeleton className="h-40" />}
        <div className="px-2 pt-2"><Button asChild variant="link"><Link href="/topics">See every topic</Link></Button></div>
      </Panel>
    </div>
  );
}
