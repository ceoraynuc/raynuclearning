"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  ArrowRight, BookOpen, CalendarDays, CheckCircle2, ChevronRight, Clock, Flame, Layers, MailWarning, Play, Sparkles, Target, Timer, Trophy, Zap,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { Attempt, EventItem, History } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { cn, formatDate, pct } from "@/lib/utils";
import { AppPage } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DigitCountdown } from "@/components/events/countdown";
import { eventTypeLabel } from "@/components/events/event-meta";
import { DailyAccuracyChart, ScoreHistoryChart, SubjectBars } from "./charts";

export function attemptHref(a: Pick<Attempt, "id" | "mode" | "status">) {
  if (a.status === "submitted") return `/results/${a.id}`;
  return a.mode === "mock" || a.mode === "event" ? `/exam/${a.id}` : `/practice/session/${a.id}`;
}

const modeLabel: Record<Attempt["mode"], string> = { practice: "Practice", adaptive: "Adaptive test", mock: "Grand test", event: "Event paper" };

function greeting(d: Date) {
  const h = d.getHours();
  if (h < 5) return "Late night, ";
  if (h < 12) return "Good morning, ";
  if (h < 17) return "Good afternoon, ";
  if (h < 21) return "Good evening, ";
  return "Late night, ";
}

/** The last 7 days (oldest first) with whether the student practised that day. */
export function weekActivity(daily: History["daily"] | undefined, today = new Date()) {
  const active = new Set((daily || []).filter((d) => d.answered > 0).map((d) => d.date.slice(0, 10)));
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { key, day: d.toLocaleDateString("en-GB", { weekday: "narrow" }), full: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }), active: active.has(key), today: i === 6 };
  });
}

function TileTitle({ icon: Icon, children, action }: { icon?: React.ElementType; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
        {Icon && <Icon className="size-4 text-muted" />}
        {children}
      </h2>
      {action}
    </div>
  );
}

function EventTile({ events, loading }: { events: EventItem[] | undefined; loading: boolean }) {
  const next = useMemo(() => {
    const list = (events || []).filter((e) => e.status !== "finished");
    return list.find((e) => e.status === "live") || list.sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
  }, [events]);

  if (loading) return <Skeleton className="h-[248px] rounded-[20px] lg:col-span-8" />;

  return (
    <Card variant="ink" className="relative overflow-hidden p-6 sm:p-7 lg:col-span-8">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#2251ff] opacity-30 blur-[90px]" />
      {next ? (
        <div className="relative flex h-full flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            {next.status === "live" ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ff4d55] px-1.5 py-0.5 text-[11px] font-semibold text-white">
                <span className="size-1.5 animate-pulse rounded-full bg-white" /> Live now
              </span>
            ) : (
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold text-white/80">{eventTypeLabel[next.type]}</span>
            )}
            {next.entry_test && <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold text-white/80">{next.entry_test.short_name} pattern</span>}
            {next.registered && <span className="inline-flex items-center gap-1 rounded-md bg-[#2251ff] px-1.5 py-0.5 text-[11px] font-semibold text-white"><CheckCircle2 className="size-3" /> Registered</span>}
          </div>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-sm">
              <h2 className="display text-[26px] font-bold leading-tight text-white sm:text-[30px]">{next.title}</h2>
              <p className="mt-2 text-sm text-white/60">
                {formatDate(next.starts_at, { weekday: "short", day: "numeric", month: "short" })}, {new Date(next.starts_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                <span className="mx-1.5 text-white/30">/</span>
                {next.duration_minutes} min paper
                <span className="mx-1.5 text-white/30">/</span>
                {next.registrations_count} registered
              </p>
            </div>
            <div>
              <p className="mb-2 text-[12px] font-medium text-white/50">{next.status === "live" ? "Closes in" : "Starts in"}</p>
              <DigitCountdown to={next.status === "live" ? next.ends_at : next.starts_at} />
            </div>
          </div>
          <div className="mt-auto flex flex-wrap gap-2">
            <Button asChild className="bg-white text-[#101318] shadow-none hover:bg-white/90">
              <Link href={`/events/${next.slug}`}>{next.status === "live" ? "Open the paper" : next.registered ? "View event" : "Register free"}</Link>
            </Button>
            <Button asChild variant="ghost" className="text-white/80 hover:bg-white/10 hover:text-white">
              <Link href={`/events/${next.slug}#leaderboard`}><Trophy /> Leaderboard</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="relative flex h-full flex-col justify-between gap-6">
          <div>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold text-white/80">Events</span>
            <h2 className="display mt-4 text-[28px] font-bold text-white">No event on the calendar yet</h2>
            <p className="mt-2 max-w-md text-sm text-white/60">Prepathons and Mockathons show up here with a countdown. Until then, a grand test is the closest thing to test day.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="bg-white text-[#101318] hover:bg-white/90"><Link href="/mocks">Take a grand test</Link></Button>
            <Button asChild variant="ghost" className="text-white/80 hover:bg-white/10 hover:text-white"><Link href="/events">Past events</Link></Button>
          </div>
        </div>
      )}
    </Card>
  );
}

function StreakTile({ current, longest, daily }: { current: number; longest: number; daily: History["daily"] | undefined }) {
  const week = weekActivity(daily);
  const activeToday = week[6].active;
  return (
    <Card className="flex flex-col p-6 lg:col-span-4">
      <TileTitle icon={Flame}>Day streak</TileTitle>
      <div className="flex items-end gap-2">
        <span className={cn("display text-[64px] font-bold leading-[0.85] tabular-nums", current > 0 ? "text-fg" : "text-subtle")}>{current}</span>
        <span className="pb-1 text-[15px] font-medium text-muted">{current === 1 ? "day" : "days"}</span>
      </div>
      <p className="mt-3 text-sm text-muted">
        {activeToday ? "You've practised today. Come back tomorrow to keep it going." : current > 0 ? "Answer one question today to keep your streak." : "Answer one question to start a streak."}
      </p>
      <ol className="mt-auto flex justify-between pt-6" aria-label="Last 7 days">
        {week.map((d) => (
          <li key={d.key} className="flex flex-col items-center gap-2" title={`${d.full}: ${d.active ? "practised" : "no practice"}`}>
            <span
              className={cn(
                "grid size-7 place-items-center rounded-full transition",
                d.active ? "bg-brand text-white" : "bg-surface-2 ring-1 ring-line",
                d.today && !d.active && "ring-2 ring-brand/40",
              )}
            >
              {d.active && <Flame className="size-3.5" strokeWidth={2.4} />}
            </span>
            <span className={cn("text-[11px] font-medium", d.today ? "text-fg" : "text-subtle")}>{d.day}</span>
            <span className="sr-only">{d.full}: {d.active ? "practised" : "no practice"}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 border-t border-line pt-3 text-[12px] text-subtle">Longest streak: {longest} {longest === 1 ? "day" : "days"}</p>
    </Card>
  );
}

function ContinueTile({ attempts, loading, isNew }: { attempts: Attempt[] | undefined; loading: boolean; isNew: boolean }) {
  const open = attempts?.find((a) => a.status === "in_progress");
  if (loading) return <Skeleton className="h-[220px] rounded-[20px] lg:col-span-7" />;
  if (open) {
    return (
      <Card variant="raised" className="flex flex-col p-6 lg:col-span-7">
        <TileTitle icon={Play}>Pick up where you left off</TileTitle>
        {open.title !== modeLabel[open.mode] && <p className="text-sm text-muted">{modeLabel[open.mode]}</p>}
        <h3 className="display mt-1 text-[24px] font-bold">{open.title}</h3>
        <p className="mt-2 text-sm text-muted">
          {open.total_questions} questions, started {formatDate(open.started_at, { day: "numeric", month: "short" })}
          {open.expires_at ? ". The clock is still running." : "."}
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <Button asChild size="lg"><Link href={attemptHref(open)}>Continue <ArrowRight /></Link></Button>
          <Button asChild size="lg" variant="ghost"><Link href="/practice">Start something new</Link></Button>
        </div>
      </Card>
    );
  }
  return (
    <Card variant="raised" className="relative flex flex-col overflow-hidden p-6 lg:col-span-7">
      <TileTitle icon={Zap}>{isNew ? "Start here" : "Today's warm-up"}</TileTitle>
      <h3 className="display text-[26px] font-bold leading-tight">Timed sprint: 30 questions, 20 minutes</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {isNew
          ? "One quick sprint gives Raynuc enough to find your weak topics and build your study plan."
          : "Mixed questions against the clock. Your answers stay hidden until the end, like the real thing."}
      </p>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted">
        <span className="flex items-center gap-1.5"><Timer className="size-4" /> 40 sec a question</span>
        <span className="flex items-center gap-1.5"><Target className="size-4" /> Pick any subject</span>
        <span className="flex items-center gap-1.5"><CheckCircle2 className="size-4" /> No negative marking</span>
      </div>
      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        <Button asChild size="lg"><Link href="/sprint">Start a sprint <ArrowRight /></Link></Button>
        <Button asChild size="lg" variant="ghost"><Link href="/practice">Practise a topic instead</Link></Button>
      </div>
    </Card>
  );
}

function StatsTile({ o }: { o: { questions_answered: number; correct: number; accuracy: number; avg_time_per_question_seconds: number; mocks_taken: number; adaptive_tests_taken: number } | undefined }) {
  const items = [
    { l: "Questions answered", v: o ? o.questions_answered : null, h: o ? `${o.correct} correct` : "" },
    { l: "Accuracy", v: o && o.questions_answered ? pct(o.accuracy) : "—", h: "across all practice" },
    { l: "Time per question", v: o && o.questions_answered ? `${Math.round(o.avg_time_per_question_seconds)}s` : "—", h: "on average" },
    { l: "Grand tests", v: o ? o.mocks_taken : null, h: o ? `${o.adaptive_tests_taken} adaptive tests` : "" },
  ];
  return (
    <Card className="grid grid-cols-2 lg:col-span-5">
      {items.map((s, i) => (
        <div key={s.l} className={cn("p-5", i % 2 === 0 && "border-r border-line", i < 2 && "border-b border-line")}>
          <p className="text-[13px] text-muted">{s.l}</p>
          {s.v === null ? <Skeleton className="mt-2 h-8 w-16" /> : <p className="display mt-1.5 text-[30px] font-bold tabular-nums">{s.v}</p>}
          <p className="mt-0.5 text-[12px] text-subtle">{s.h}</p>
        </div>
      ))}
    </Card>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const sp = useSearchParams();
  const overview = useQuery({ queryKey: ["analytics", "overview"], queryFn: api.overview });
  const history = useQuery({ queryKey: ["analytics", "history"], queryFn: api.history });
  const subjects = useQuery({ queryKey: ["analytics", "subjects"], queryFn: api.subjectStats });
  const topics = useQuery({ queryKey: ["analytics", "topics"], queryFn: () => api.topicStats() });
  const studyNext = useQuery({ queryKey: ["analytics", "study-next"], queryFn: api.studyNext });
  const attempts = useQuery({ queryKey: ["attempts", "recent"], queryFn: () => api.attempts({ page: 1 }) });
  const events = useQuery({ queryKey: ["events", "dashboard"], queryFn: () => api.events() });
  const [now] = useState(() => new Date());

  if (!user) return null;
  const o = overview.data;
  const isNew = !!o && o.questions_answered === 0;
  const weak = (topics.data || []).filter((t) => t.attempted > 0).slice(0, 5);
  const firstName = user.name.split(" ")[0];

  return (
    <AppPage>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted">{now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="display mt-1 text-[32px] font-bold sm:text-[40px]">
            {sp.get("welcome") ? "Welcome to Raynuc, " : greeting(now)}
            {firstName}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary"><Link href="/adaptive"><Target /> Adaptive test</Link></Button>
          <Button asChild><Link href="/sprint"><Zap /> Timed sprint</Link></Button>
        </div>
      </div>

      {sp.get("verified") && (
        <div role="status" className="mb-6 flex items-center gap-3 rounded-2xl bg-success-bg px-4 py-3 text-sm font-medium text-success">
          <CheckCircle2 className="size-4" /> Your email is verified.
        </div>
      )}
      {!user.email_verified && !sp.get("verified") && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl bg-warn-bg px-4 py-3 text-sm text-warn sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2.5 font-medium"><MailWarning className="size-4 shrink-0" /> Verify your email to upgrade and to recover your account.</p>
          <Button asChild size="sm" variant="secondary"><Link href="/verify-email">Verify email</Link></Button>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="grid gap-4 lg:grid-cols-12 [&>*]:min-w-0"
      >
        <EventTile events={events.data} loading={events.isLoading} />
        <StreakTile current={user.streak.current} longest={user.streak.longest} daily={history.data?.daily} />
        <ContinueTile attempts={attempts.data?.data} loading={attempts.isLoading} isNew={isNew} />
        <StatsTile o={o} />

        <Card className="p-6 lg:col-span-8">
          <TileTitle icon={Layers} action={<Link href="/progress" className="flex items-center text-[13px] font-medium text-brand hover:underline">Progress <ChevronRight className="size-4" /></Link>}>
            Score history
          </TileTitle>
          {history.isLoading ? (
            <Skeleton className="h-56" />
          ) : history.data && history.data.exams.length > 0 ? (
            <ScoreHistoryChart exams={history.data.exams} />
          ) : (
            <div className="grid h-56 place-items-center rounded-2xl bg-surface-2 px-6 text-center">
              <div>
                <p className="font-medium">Your scores will chart here</p>
                <p className="mt-1 text-sm text-muted">Finish a grand test or an adaptive test to see your first point.</p>
                <Button asChild size="sm" variant="secondary" className="mt-4"><Link href="/mocks">Browse grand tests</Link></Button>
              </div>
            </div>
          )}
        </Card>

        <Card className="flex flex-col p-6 lg:col-span-4">
          <TileTitle icon={Target} action={<Link href="/topics" className="flex items-center text-[13px] font-medium text-brand hover:underline">All topics <ChevronRight className="size-4" /></Link>}>
            Weakest topics
          </TileTitle>
          {topics.isLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : weak.length ? (
            <ul className="-mx-2 flex-1">
              {weak.map((t) => (
                <li key={t.topic.id}>
                  <Link href={`/practice?topic=${t.topic.id}`} className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{t.topic.name}</span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-3">
                        <span className={cn("block h-full rounded-full", t.mastery < 40 ? "bg-danger" : t.mastery < 70 ? "bg-warn" : "bg-success")} style={{ width: `${Math.max(4, t.mastery)}%` }} />
                      </span>
                    </span>
                    <span className="w-10 text-right text-[13px] font-semibold tabular-nums">{Math.round(t.mastery)}%</span>
                    <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Practise a few questions and Raynuc will rank the topics you find hardest.</p>
          )}
        </Card>

        <Card className="p-6 lg:col-span-7">
          <TileTitle icon={CalendarDays} action={<Link href="/study-plan" className="flex items-center text-[13px] font-medium text-brand hover:underline">Study plan <ChevronRight className="size-4" /></Link>}>
            Study next
          </TileTitle>
          {studyNext.isLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : studyNext.data?.items.length ? (
            <ul className="divide-y divide-line">
              {studyNext.data.items.slice(0, 4).map((it) => (
                <li key={it.topic.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{it.topic.name}</p>
                    <p className="text-[13px] text-muted">
                      {it.subject.name}
                      <span className="mx-1.5 text-subtle">/</span>
                      {it.accuracy !== null ? `${Math.round(it.accuracy)}% so far` : it.why}
                    </p>
                    {it.resources.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {it.resources.slice(0, 2).map((r) => (
                          <Link key={r.slug} href={`/library/${r.slug}`} className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-1.5 py-0.5 text-[12px] text-muted hover:text-fg">
                            <BookOpen className="size-3" /> {r.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button asChild size="sm" variant="soft"><Link href={`/practice?topic=${it.practice.topic_id}`}>Practise {it.practice.count}</Link></Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nothing queued. Practise any topic and suggestions will appear.</p>
          )}
        </Card>

        <Card className="p-6 lg:col-span-5">
          <TileTitle icon={Sparkles}>Accuracy by subject</TileTitle>
          {subjects.isLoading ? (
            <Skeleton className="h-40" />
          ) : subjects.data?.length ? (
            <SubjectBars subjects={subjects.data.slice(0, 6)} />
          ) : (
            <p className="text-sm text-muted">Each subject you practise gets a bar here.</p>
          )}
        </Card>

        {history.data && history.data.daily.length > 1 && (
          <Card className="p-6 lg:col-span-7">
            <TileTitle icon={Clock}>Daily accuracy</TileTitle>
            <DailyAccuracyChart daily={history.data.daily} height={200} />
          </Card>
        )}

        <Card className={cn("p-6", history.data && history.data.daily.length > 1 ? "lg:col-span-5" : "lg:col-span-12")}>
          <TileTitle icon={Clock} action={<Link href="/history" className="flex items-center text-[13px] font-medium text-brand hover:underline">Test history <ChevronRight className="size-4" /></Link>}>
            Recent activity
          </TileTitle>
          {attempts.isLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
          ) : attempts.data?.data.length ? (
            <ul className="-mx-2">
              {attempts.data.data.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <Link href={attemptHref(a)} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{a.title}</span>
                      <span className="text-[12px] text-muted">{modeLabel[a.mode]}, {formatDate(a.started_at, { day: "numeric", month: "short" })}</span>
                    </span>
                    {a.status === "submitted" ? (
                      <span className="text-right text-sm font-semibold tabular-nums">
                        {a.score ?? 0}<span className="font-normal text-subtle">/{a.max_score ?? a.total_questions}</span>
                      </span>
                    ) : (
                      <Badge variant="warn">In progress</Badge>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Your practice sessions and tests will be listed here.</p>
          )}
        </Card>
      </motion.div>
    </AppPage>
  );
}
