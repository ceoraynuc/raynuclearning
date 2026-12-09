"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Brain, CheckCircle2, Clock, Flame, Gauge, MailWarning, Play, Sparkles, Target, Timer, Trophy } from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import type { Attempt, LimitUsage } from "@/lib/api/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Container, Stat } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn, formatDateTime, libraryTypeLabel } from "@/lib/utils";
import { DailyAccuracyChart, ScoreHistoryChart, SubjectBars } from "./charts";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function attemptHref(a: Pick<Attempt, "id" | "mode" | "status">) {
  if (a.status === "submitted") return `/results/${a.id}`;
  return a.mode === "mock" || a.mode === "event" ? `/exam/${a.id}` : `/practice/session/${a.id}`;
}

const modeLabel: Record<string, string> = { practice: "Practice", adaptive: "Adaptive", mock: "Mock", event: "Event" };

export function Dashboard() {
  const { user } = useAuth();
  const params = useSearchParams();
  const overview = useQuery({ queryKey: ["analytics", "overview"], queryFn: api.overview });
  const history = useQuery({ queryKey: ["analytics", "history"], queryFn: api.history });
  const subjects = useQuery({ queryKey: ["analytics", "subjects"], queryFn: api.subjectStats });
  const topics = useQuery({ queryKey: ["analytics", "topics"], queryFn: () => api.topicStats() });
  const next = useQuery({ queryKey: ["analytics", "study-next"], queryFn: api.studyNext });
  const attempts = useQuery({ queryKey: ["attempts", "recent"], queryFn: () => api.attempts() });

  if (!user) return null;
  const o = overview.data;
  const isNew = o && o.questions_answered === 0;
  const firstName = user.name.split(" ")[0];

  return (
    <Container className="pb-10 pt-8 sm:pt-12">
      {params.get("welcome") === "1" && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-sm">
          <Sparkles className="mt-0.5 size-4 shrink-0" />
          <p>
            <span className="font-medium">Welcome to Raynuc, {firstName}.</span>{" "}
            <span className="text-muted">Start with a short practice set — your analytics and &ldquo;Study next&rdquo; list build from your answers.</span>
          </p>
        </div>
      )}
      {!user.email_verified && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl bg-warn-bg p-4 text-sm text-warn sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2.5"><MailWarning className="mt-0.5 size-4 shrink-0" /> Please verify your email — it&apos;s needed for payments and account recovery.</p>
          <Button asChild size="sm" variant="secondary"><Link href="/verify-email">Verify email</Link></Button>
        </div>
      )}

      <div className="flex flex-col gap-5 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Dashboard</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {greeting()}, {firstName}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Badge variant={user.plan.is_pro ? "ink" : "outline"}>{user.plan.name} plan</Badge>
            {user.target_universities.length > 0 && <span>Targeting {user.target_universities.join(", ")}</span>}
            {!user.plan.is_pro && (
              <Link href="/billing?upgrade=pro" className="underline-offset-4 hover:text-fg hover:underline">Upgrade to Pro →</Link>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild><Link href="/practice"><Play /> Practice</Link></Button>
          <Button asChild variant="secondary"><Link href="/adaptive"><Brain /> Adaptive test</Link></Button>
          <Button asChild variant="secondary"><Link href="/mocks"><Timer /> Mocks</Link></Button>
        </div>
      </div>

      {/* Stats */}
      <section aria-label="Your stats" className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {overview.isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[106px] rounded-2xl" />)
        ) : overview.isError ? (
          <ErrorState className="col-span-full" error={overview.error} onRetry={() => overview.refetch()} />
        ) : o ? (
          <>
            <Stat label="Questions answered" value={o.questions_answered.toLocaleString()} hint={<><CheckCircle2 className="mr-1 inline size-3" />{o.correct} correct</>} />
            <Stat label="Accuracy" value={`${Math.round(o.accuracy)}%`} hint={<><Target className="mr-1 inline size-3" />all practice</>} />
            <Stat label="Avg time / question" value={`${Math.round(o.avg_time_per_question_seconds)}s`} hint={<><Clock className="mr-1 inline size-3" />per answer</>} />
            <Stat label="Mocks taken" value={o.mocks_taken} hint={<><Trophy className="mr-1 inline size-3" />{o.adaptive_tests_taken} adaptive</>} />
            <Stat className="col-span-2 lg:col-span-1" label="Streak" value={<span className="inline-flex items-center gap-2"><Flame className="size-6" />{o.streak.current}d</span>} hint={`Longest ${o.streak.longest} days`} />
          </>
        ) : null}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Score history</CardTitle>
              <CardDescription>Your mocks, adaptive and event results over time.</CardDescription>
            </CardHeader>
            <CardContent>
              {history.isLoading ? <Skeleton className="h-56" /> : history.isError ? (
                <ErrorState error={history.error} onRetry={() => history.refetch()} />
              ) : history.data && history.data.exams.length > 0 ? (
                <ScoreHistoryChart exams={history.data.exams} />
              ) : (
                <EmptyState icon={Gauge} title="No scored tests yet" description="Take a mock or adaptive test to start your score history." action={<Button asChild size="sm" variant="secondary"><Link href="/mocks">Browse mocks</Link></Button>} />
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Daily accuracy</CardTitle>
                <CardDescription>Last 14 active days</CardDescription>
              </CardHeader>
              <CardContent>
                {history.isLoading ? <Skeleton className="h-56" /> : history.data && history.data.daily.length > 0 ? (
                  <DailyAccuracyChart daily={history.data.daily} />
                ) : (
                  <EmptyState title="Answer a few questions to see analytics" className="py-10" />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>By subject</CardTitle>
                <CardDescription>Accuracy across everything you&apos;ve answered</CardDescription>
              </CardHeader>
              <CardContent>
                {subjects.isLoading ? <Skeleton className="h-40" /> : subjects.data && subjects.data.length > 0 ? (
                  <SubjectBars subjects={subjects.data} />
                ) : (
                  <EmptyState title="Answer a few questions to see analytics" className="py-10" />
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {attempts.isLoading ? <Skeleton className="h-40" /> : attempts.isError ? (
                <ErrorState error={attempts.error} onRetry={() => attempts.refetch()} />
              ) : attempts.data && attempts.data.data.length > 0 ? (
                <ul className="divide-y divide-line">
                  {attempts.data.data.slice(0, 8).map((a) => (
                    <li key={a.id}>
                      <Link href={attemptHref(a)} className="-mx-2 flex items-center justify-between gap-4 rounded-xl px-2 py-3 transition hover:bg-surface-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{a.title}</p>
                          <p className="mt-0.5 text-xs text-subtle">{modeLabel[a.mode]} · {formatDateTime(a.submitted_at || a.started_at)}</p>
                        </div>
                        {a.status === "submitted" ? (
                          <span className="shrink-0 text-right text-sm tabular-nums">
                            {a.score ?? 0}<span className="text-subtle">/{a.max_score ?? a.total_questions}</span>
                            {a.percentile !== null && <span className="block text-xs text-subtle">P{Math.round(a.percentile)}</span>}
                          </span>
                        ) : (
                          <Badge variant="warn">Resume</Badge>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState icon={Play} title="Nothing yet" description="Your practice sessions and tests will show up here." action={<Button asChild size="sm"><Link href="/practice">Start practising</Link></Button>} />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Study next</CardTitle>
              <CardDescription>
                {next.data?.reason === "not_enough_data" ? "Topics you haven't explored yet." : "Built from your weakest topics."}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              {next.isLoading ? <Skeleton className="h-48" /> : next.isError ? (
                <ErrorState error={next.error} onRetry={() => next.refetch()} />
              ) : next.data && next.data.items.length > 0 ? (
                <ol className="space-y-3">
                  {next.data.items.slice(0, 5).map((it, i) => (
                    <li key={it.topic.id} className="rounded-xl border border-line p-3.5">
                      <div className="flex items-start gap-3">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-2 font-mono text-[11px]">{i + 1}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{it.topic.name}</p>
                          <p className="text-xs text-subtle">{it.subject.name} · {it.why}</p>
                          {it.resources.length > 0 && (
                            <ul className="mt-2 space-y-1">
                              {it.resources.slice(0, 2).map((r) => (
                                <li key={r.slug}>
                                  <Link href={`/library/${r.slug}`} className="inline-flex items-center gap-1.5 text-xs text-muted underline-offset-4 hover:text-fg hover:underline">
                                    <BookOpen className="size-3" /> {libraryTypeLabel[r.type] ?? r.type}: {r.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                          <Link href={`/practice?topic=${it.practice.topic_id}`} className="mt-2 inline-flex items-center gap-1 text-xs font-medium underline-offset-4 hover:underline">
                            Practice {it.practice.count} questions <ArrowRight className="size-3" />
                          </Link>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState title="Nothing to suggest yet" className="py-10" />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Weak topics</CardTitle>
              <CardDescription>Lowest mastery first</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              {topics.isLoading ? <Skeleton className="h-40" /> : topics.data && topics.data.length > 0 ? (
                <ul className="space-y-3.5">
                  {topics.data.slice(0, 6).map((t) => (
                    <li key={t.topic.id}>
                      <div className="flex items-baseline justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{t.topic.name}</p>
                          <p className="text-xs text-subtle">{t.subject.name} · {Math.round(t.accuracy)}% of {t.attempted}</p>
                        </div>
                        <Link href={`/practice?topic=${t.topic.id}`} className="shrink-0 text-xs font-medium underline-offset-4 hover:underline">Practice</Link>
                      </div>
                      <Progress className="mt-2" value={t.mastery} tone={t.mastery < 40 ? "danger" : t.mastery < 70 ? "warn" : "success"} label={`${t.topic.name} mastery`} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title="Answer a few questions to see analytics" className="py-10" />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Today&apos;s limits</CardTitle>
              <CardDescription>{user.plan.is_pro ? "Pro plan" : "Free plan · resets daily"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {o ? (
                <>
                  <LimitRow label="Practice questions" u={o.limits.daily_practice_questions} />
                  <LimitRow label="Adaptive tests" u={o.limits.daily_adaptive_tests} />
                  <LimitRow label="Raynuc AI questions" u={o.limits.daily_ai_requests} />
                  {!user.plan.is_pro && (
                    <Button asChild variant="secondary" size="sm" className="w-full"><Link href="/billing?upgrade=pro">Get more with Pro</Link></Button>
                  )}
                </>
              ) : (
                <Skeleton className="h-32" />
              )}
            </CardContent>
          </Card>
          {isNew && (
            <p className="px-1 text-xs text-subtle">Tip: analytics, weak topics and percentiles appear after your first answers.</p>
          )}
        </div>
      </div>
    </Container>
  );
}

function LimitRow({ label, u }: { label: string; u: LimitUsage }) {
  const unlimited = u.limit === null;
  const pctUsed = unlimited ? 0 : u.limit ? (u.used / u.limit) * 100 : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span>{label}</span>
        <span className={cn("tabular-nums text-muted", !u.allowed && "text-danger")}>
          {unlimited ? `${u.used} · unlimited` : `${u.used} / ${u.limit}`}
        </span>
      </div>
      <Progress value={unlimited ? 100 : pctUsed} tone={unlimited ? "success" : pctUsed >= 100 ? "danger" : pctUsed >= 80 ? "warn" : "ink"} label={`${label} used`} />
    </div>
  );
}
