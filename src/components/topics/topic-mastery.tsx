"use client";

import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { TopicStat } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn, nf } from "@/lib/utils";

function band(m: number | null) {
  if (m === null) return { label: "Not started", tone: "text-subtle", bar: "bg-surface-3" };
  if (m >= 75) return { label: "Strong", tone: "text-success", bar: "bg-success" };
  if (m >= 50) return { label: "Getting there", tone: "text-brand", bar: "bg-brand" };
  return { label: "Needs work", tone: "text-danger", bar: "bg-danger" };
}

export function TopicMastery() {
  const { status } = useAuth();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const subjectsQ = useQuery({ queryKey: ["subjects"], queryFn: api.subjects });
  const statsQ = useQuery({ queryKey: ["analytics", "topics"], queryFn: () => api.topicStats(), enabled: status === "authenticated" });
  const [search, setSearch] = useState("");
  const subjects = useMemo(() => subjectsQ.data ?? [], [subjectsQ.data]);
  const active = subjects.find((s) => s.slug === sp.get("subject")) ?? subjects[0];
  const stats = useMemo(() => new Map<number, TopicStat>((statsQ.data ?? []).map((t) => [t.topic.id, t])), [statsQ.data]);

  const subjectMastery = (id: number) => {
    const rows = (statsQ.data ?? []).filter((t) => t.subject.id === id);
    if (!rows.length) return null;
    return rows.reduce((n, t) => n + t.mastery, 0) / rows.length;
  };

  if (subjectsQ.isError) return <ErrorState error={subjectsQ.error} onRetry={() => subjectsQ.refetch()} />;
  if (subjectsQ.isLoading || !active) return <Skeleton className="h-96 rounded-[20px]" />;

  const topics = active.topics.filter((t) => !search || t.name.toLowerCase().includes(search.toLowerCase()));
  const pick = (slug: string) => router.replace(`${pathname}?subject=${slug}`, { scroll: false });

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      {/* Subject rail */}
      <nav aria-label="Subjects" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:block lg:space-y-1 lg:px-0">
        {subjects.map((s) => {
          const m = subjectMastery(s.id);
          const on = s.id === active.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => pick(s.slug)}
              aria-current={on ? "true" : undefined}
              className={cn(
                "flex shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition lg:w-full",
                on ? "bg-surface shadow-sm ring-1 ring-line" : "text-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              <span className="min-w-0">
                <span className={cn("block truncate text-[0.875rem] font-semibold", on && "text-fg")}>{s.name}</span>
                <span className="block text-[0.75rem] text-subtle">{s.topics.length} topics, {nf.format(s.questions_count)} MCQs</span>
              </span>
              {m !== null && <span className={cn("text-[0.8125rem] font-semibold tabular-nums", band(m).tone)}>{Math.round(m)}%</span>}
            </button>
          );
        })}
      </nav>

      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="display text-[1.5rem] font-bold">{active.name}</h2>
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
            <Input aria-label="Search topics" placeholder="Search topics" value={search} onChange={(e) => setSearch(e.target.value)} className="h-10 pl-9" />
          </div>
        </div>
        {status === "guest" && (
          <p className="mb-4 rounded-xl bg-brand-soft/60 px-4 py-3 text-[0.8125rem] text-muted">
            <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="font-semibold text-brand">Log in</Link> to see your mastery for each topic.
          </p>
        )}
        {topics.length === 0 ? (
          <EmptyState title="No topics match your search" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {topics.map((t) => {
              const s = stats.get(t.id);
              const m = s ? s.mastery : null;
              const b = band(m);
              return (
                <Card key={t.id} className="flex flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[0.9375rem] font-semibold leading-snug">{t.name}</p>
                    <span className={cn("shrink-0 text-[0.75rem] font-semibold", b.tone)}>{b.label}</span>
                  </div>
                  <p className="mt-1 text-[0.8125rem] text-muted">
                    {t.questions_count} questions{s ? `, ${s.correct} of ${s.attempted} right` : ""}
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                      <div className={cn("h-full rounded-full transition-[width] duration-500", b.bar)} style={{ width: `${m ?? 0}%` }} />
                    </div>
                    <span className="w-10 text-right text-[0.8125rem] font-semibold tabular-nums">{m === null ? "–" : `${Math.round(m)}%`}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button asChild size="sm" variant={m !== null && m < 50 ? "primary" : "secondary"} className="flex-1" disabled={t.questions_count === 0}>
                      <Link href={`/practice?subject=${active.id}&topic=${t.id}`}>Practise</Link>
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/sprint?subject=${active.id}&topic=${t.id}`}>Sprint</Link>
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
