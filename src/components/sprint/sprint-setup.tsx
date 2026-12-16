"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Timer as TimerIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api/client";
import type { Attempt } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { LimitNotice } from "@/components/quiz/limit-notice";
import { cn, nf } from "@/lib/utils";
import { SPRINT_PRESETS, writeSprint } from "./storage";

/** Server clock minus device clock. */
const clockOffsetOf = (serverIso: string) => Date.parse(serverIso) - Date.now();
const deviceNow = () => Date.now();

function MixBar({ attempt }: { attempt: Attempt }) {
  const items = attempt.items || [];
  const counts = { easy: 0, medium: 0, hard: 0 } as Record<string, number>;
  for (const it of items) counts[it.question.difficulty] = (counts[it.question.difficulty] ?? 0) + 1;
  const total = items.length || 1;
  const parts = [
    { k: "easy", label: "easy", c: "bg-success" },
    { k: "medium", label: "medium", c: "bg-warn" },
    { k: "hard", label: "hard", c: "bg-danger" },
  ];
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-[0.8125rem] font-semibold">The mix</p>
        <p className="text-[0.75rem] text-subtle">Picked for this sprint</p>
      </div>
      <div className="mt-2.5 flex h-2 gap-0.5 overflow-hidden rounded-full">
        {parts.map((p) => (counts[p.k] ? <div key={p.k} className={p.c} style={{ width: `${(counts[p.k] / total) * 100}%` }} /> : null))}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
        {parts.map((p) => (
          <span key={p.k} className="flex items-center gap-1.5">
            <span className={cn("size-2 rounded-full", p.c)} /> <span className="font-semibold tabular-nums text-fg">{counts[p.k] ?? 0}</span> {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SprintSetup() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAuth();
  const subjectsQ = useQuery({ queryKey: ["subjects"], queryFn: api.subjects });
  const [subjectId, setSubjectId] = useState<number | null>(Number(sp.get("subject")) || null);
  const [topicId, setTopicId] = useState<number | null>(Number(sp.get("topic")) || null);
  const [presetIdx, setPresetIdx] = useState(2);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [ready, setReady] = useState<(Attempt & { clockOffset: number }) | null>(null);

  const subjects = useMemo(() => subjectsQ.data || [], [subjectsQ.data]);
  const resolvedSubjectId = useMemo(() => {
    if (subjectId) return subjectId;
    if (topicId) return subjects.find((s) => s.topics.some((t) => t.id === topicId))?.id ?? null;
    return null;
  }, [subjectId, topicId, subjects]);
  const subject = subjects.find((s) => s.id === resolvedSubjectId) || null;
  const topic = subject?.topics.find((t) => t.id === topicId) || null;
  const preset = SPRINT_PRESETS[presetIdx];

  const create = async () => {
    if (status !== "authenticated") return router.push(`/login?next=${encodeURIComponent(pathname)}`);
    if (!subject) return;
    setCreating(true);
    setError(null);
    try {
      const a = await api.startPractice({ subject_id: subject.id, topic_id: topic?.id, count: preset.count });
      setReady({ ...a, clockOffset: clockOffsetOf(a.server_time) });
    } catch (e) {
      setError(e);
    } finally {
      setCreating(false);
    }
  };

  const begin = () => {
    if (!ready) return;
    const n = ready.items?.length || preset.count;
    // Keep the chosen pace if the bank returned fewer questions than asked.
    const minutes = n === preset.count ? preset.minutes : Math.max(1, Math.round((preset.minutes / preset.count) * n));
    writeSprint(ready.id, { minutes, begin: deviceNow() + ready.clockOffset });
    router.push(`/sprint/${ready.id}`);
  };

  if (subjectsQ.isError) return <ErrorState error={subjectsQ.error} onRetry={() => subjectsQ.refetch()} />;

  const readyCount = ready?.items?.length ?? preset.count;
  const readyMinutes = ready && readyCount !== preset.count ? Math.max(1, Math.round((preset.minutes / preset.count) * readyCount)) : preset.minutes;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-10">
        <section aria-labelledby="sprint-subject">
          <h2 id="sprint-subject" className="text-[1.0625rem] font-semibold tracking-[-0.01em]">Choose a subject</h2>
          {subjectsQ.isLoading ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[76px] rounded-2xl" />)}</div>
          ) : (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {subjects.map((s) => {
                const on = s.id === resolvedSubjectId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => { setSubjectId(on ? null : s.id); setTopicId(null); }}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3.5 text-left shadow-sm ring-1 transition",
                      on ? "ring-2 ring-brand" : "ring-line hover:ring-line-strong",
                    )}
                  >
                    <span>
                      <span className="block text-[0.9375rem] font-semibold">{s.name}</span>
                      <span className="mt-0.5 block text-[0.8125rem] text-muted">{nf.format(s.questions_count)} questions</span>
                    </span>
                    <span className={cn("grid size-6 place-items-center rounded-full", on ? "bg-brand text-brand-fg" : "ring-1 ring-line-strong")}>{on && <Check className="size-3.5" strokeWidth={3} />}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {subject && (
          <section aria-labelledby="sprint-topic">
            <h2 id="sprint-topic" className="text-[1.0625rem] font-semibold tracking-[-0.01em]">Narrow it to a topic <span className="font-normal text-subtle">(optional)</span></h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {[{ id: null as number | null, name: `All of ${subject.name}`, questions_count: subject.questions_count }, ...subject.topics].map((t) => {
                const on = topicId === t.id;
                return (
                  <button
                    key={t.id ?? "all"}
                    type="button"
                    aria-pressed={on}
                    disabled={t.questions_count === 0}
                    onClick={() => setTopicId(t.id)}
                    className={cn(
                      "rounded-xl px-3.5 py-2 text-[0.875rem] font-medium transition disabled:opacity-40",
                      on ? "bg-ink text-ink-fg" : "bg-surface text-muted shadow-sm ring-1 ring-line hover:text-fg",
                    )}
                  >
                    {t.name}
                    <span className="ml-1.5 text-[0.75rem] tabular-nums opacity-60">{t.questions_count}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <aside className="lg:sticky lg:top-8 lg:self-start">
        <Card variant="raised" className="p-5">
          <p className="text-[0.9375rem] font-semibold">Length</p>
          <div role="radiogroup" aria-label="Sprint length" className="mt-3 grid gap-2">
            {SPRINT_PRESETS.map((p, i) => {
              const on = i === presetIdx;
              return (
                <button
                  key={p.count}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPresetIdx(i)}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-4 py-3 text-left transition",
                    on ? "bg-brand-soft ring-2 ring-brand" : "bg-surface-2 hover:bg-surface-3",
                  )}
                >
                  <span>
                    <span className="block text-[0.875rem] font-semibold">{p.label}</span>
                    <span className="block text-[0.8125rem] text-muted">{p.count} questions</span>
                  </span>
                  <span className="display text-[1.375rem] font-bold tabular-nums">{p.minutes}:00</span>
                </button>
              );
            })}
          </div>
          <Button size="lg" className="mt-5 w-full" onClick={create} loading={creating} disabled={!subject && status === "authenticated"}>
            <TimerIcon /> {status === "authenticated" ? (subject ? "Set up sprint" : "Choose a subject first") : "Log in to start"}
          </Button>
          <p className="mt-3 text-[0.75rem] leading-relaxed text-subtle">
            No feedback until the end, like the real paper. Wrong answers don&apos;t cost marks in a sprint.
          </p>
          {error ? (
            <div className="mt-4">
              <LimitNotice error={error} />
              {!(error instanceof ApiError && ["plan_limit_reached", "pro_required"].includes(error.code)) && (
                <p className="text-sm text-danger" role="alert">{(error as Error).message}</p>
              )}
            </div>
          ) : null}
        </Card>
      </aside>

      <Dialog open={!!ready} onOpenChange={(o) => !o && setReady(null)}>
        <DialogContent title={topic ? `${topic.name} sprint` : `${subject?.name ?? ""} sprint`} description={`${readyCount} questions against the clock.`} className="max-w-md">
          <p className="display text-center text-[5.5rem] font-bold leading-none tracking-[-0.05em] tabular-nums">{readyMinutes}:00</p>
          <p className="mt-2 text-center text-[0.8125rem] text-muted">minutes on the clock</p>
          <dl className="mt-6 divide-y divide-line rounded-2xl bg-surface-2 px-4">
            {[
              ["Questions", String(readyCount)],
              ["Pace", `${Math.round((readyMinutes * 60) / Math.max(1, readyCount))} s each`],
              ["Wrong answers", "Cost nothing"],
            ].map(([l, v]) => (
              <div key={l} className="flex items-center justify-between py-3 text-[0.875rem]">
                <dt className="text-muted">{l}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {ready && <div className="mt-5"><MixBar attempt={ready} /></div>}
          <Button size="lg" className="mt-6 w-full" onClick={begin}>Start sprint</Button>
          <p className="mt-3 text-center text-[0.75rem] text-subtle">The clock starts when you press Start.</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
