"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarClock, CheckCircle2, Clock, FileQuestion, Lock, RotateCcw, ShieldCheck, Sparkles, Trophy, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import type { EventItem } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn, formatDateTime, formatDuration } from "@/lib/utils";
import { DigitCountdown } from "./countdown";
import { EventStatusBadge, eventTypeLabel } from "./event-meta";

export function EventDetail({ slug }: { slug: string }) {
  const { status: auth } = useAuth();
  const q = useQuery({ queryKey: ["event", slug, auth], queryFn: () => api.event(slug), enabled: auth !== "loading" });

  if (q.isPending)
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-64 rounded-[20px]" />
      </div>
    );
  if (q.isError) {
    const e = q.error as ApiError;
    return <ErrorState title={e.status === 404 ? "Event not found" : undefined} error={e} onRetry={e.status === 404 ? undefined : () => q.refetch()} />;
  }
  const e = q.data;

  return (
    <div>
      <Link href="/events" className="inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-brand hover:underline">
        <ArrowLeft className="size-4" /> Events
      </Link>
      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline"><Trophy />{eventTypeLabel[e.type] ?? e.type}</Badge>
          <EventStatusBadge status={e.status} />
          {e.is_pro_only && <Badge variant="pro">Pro only</Badge>}
          {e.entry_test && <Badge>{e.entry_test.short_name} pattern</Badge>}
        </div>
        <h1 className="display mt-3 text-[2rem] font-bold text-balance sm:text-[2.625rem]">{e.title}</h1>
        {e.description && <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">{e.description}</p>}
      </header>

      <div className="mt-8 space-y-4">
        <ActionPanel event={e} />

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-4">
            <Leaderboard slug={e.slug} live={e.status === "live"} finished={e.status === "finished"} />
          </div>
          <div className="space-y-4">
            <Card className="p-5 sm:p-6">
              <h2 className="text-[0.9375rem] font-semibold">Schedule</h2>
              <dl className="mt-4 space-y-3.5 text-sm">
                <Row icon={CalendarClock} label="Registration" value={`${formatDateTime(e.registration_opens_at)} to ${formatDateTime(e.registration_closes_at)}`} />
                <Row icon={Clock} label="Live window" value={`${formatDateTime(e.starts_at)} to ${formatDateTime(e.ends_at)}`} />
                <Row icon={FileQuestion} label="Paper" value={`${e.questions_count ?? "—"} questions, ${e.duration_minutes} min`} />
                <Row icon={Users} label="Registered" value={`${e.registrations_count}${e.max_participants ? ` of ${e.max_participants}` : ""}`} />
              </dl>
            </Card>
            <Card className="p-5 sm:p-6">
              <h2 className="text-[0.9375rem] font-semibold">Rules</h2>
              <ul className="mt-4 space-y-3 text-sm text-muted">
                <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-brand" />Start any time in the live window. Your {e.duration_minutes}-minute timer runs on the server and the paper submits itself at zero.</li>
                <li className="flex gap-3"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" />One attempt each. Answers and explanations stay hidden until you submit.</li>
                <li className="flex gap-3"><Sparkles className="mt-0.5 size-4 shrink-0 text-ai" />Raynuc is off during the event and opens on your review screen afterwards.</li>
                <li className="flex gap-3"><Trophy className="mt-0.5 size-4 shrink-0 text-brand" />Ranked by score, then time taken. The board shows first name and city only.</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-subtle" aria-hidden />
      <div>
        <dt className="text-[0.75rem] text-subtle">{label}</dt>
        <dd className="mt-0.5 font-medium">{value}</dd>
      </div>
    </div>
  );
}

function ActionPanel({ event: e }: { event: EventItem }) {
  const { status: auth } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const qc = useQueryClient();

  const register = useMutation({
    mutationFn: () => api.registerEvent(e.slug),
    onSuccess: () => {
      toast.success("You're registered. We'll see you at the start.");
      qc.invalidateQueries({ queryKey: ["event", e.slug] });
      qc.invalidateQueries({ queryKey: ["events"] });
    },
    onError: (err: ApiError) => {
      if (err.code === "registration_closed") toast.error("Registration for this event has closed.");
      else if (err.code === "event_full") toast.error("This event is full.");
      else if (err.code === "pro_required") toast.error("This event is for Pro members.");
      else toast.error(err.message);
    },
  });
  const start = useMutation({
    mutationFn: () => api.startEvent(e.slug),
    onSuccess: (a) => router.push(`/exam/${a.id}`),
    onError: (err: ApiError) => {
      if (err.code === "already_submitted") toast.error("You've already submitted this paper.");
      else if (err.code === "event_not_live") toast.error("The event isn't live right now.");
      else toast.error(err.message);
    },
  });
  const replay = useMutation({
    mutationFn: () => api.startMock(e.replay_mock!.slug),
    onSuccess: (a) => router.push(`/exam/${a.id}`),
    onError: (err: ApiError) => {
      if (err.code === "pro_required") router.push("/billing?upgrade=pro");
      else toast.error(err.message);
    },
  });
  const needLogin = () => router.push(`/login?next=${encodeURIComponent(pathname)}`);
  const reg = e.my_registration;
  const submitted = reg?.score !== null && reg?.score !== undefined;
  const finished = e.status === "finished";

  let action: React.ReactNode;
  if (finished) {
    action = e.replay_mock ? (
      <Button size="lg" className="bg-white text-[#101318] shadow-none hover:bg-white/90" loading={replay.isPending} onClick={() => (auth === "authenticated" ? replay.mutate() : needLogin())}>
        <RotateCcw /> {auth === "authenticated" ? "Replay the paper" : "Log in to replay"}
      </Button>
    ) : (
      <p className="text-sm text-white/60">The paper for this event isn&apos;t available to replay.</p>
    );
  } else if (auth === "guest") {
    action = <Button size="lg" className="bg-white text-[#101318] shadow-none hover:bg-white/90" onClick={needLogin}>Log in to register</Button>;
  } else if (submitted) {
    action = null;
  } else if (e.status === "live" && e.registered) {
    action = (
      <Button size="lg" className="bg-white text-[#101318] shadow-none hover:bg-white/90" loading={start.isPending} onClick={() => start.mutate()}>
        {reg?.attempt_id ? "Resume the paper" : "Start the paper"}
      </Button>
    );
  } else if (e.registered) {
    action = <p className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white"><CheckCircle2 className="size-4 text-[#5ee39a]" /> You&apos;re registered</p>;
  } else if (e.registration_open) {
    action = (
      <Button size="lg" className="bg-white text-[#101318] shadow-none hover:bg-white/90" loading={register.isPending} onClick={() => register.mutate()}>
        {e.is_pro_only ? <><Lock /> Register (Pro)</> : "Register free"}
      </Button>
    );
  } else {
    action = <p className="rounded-xl bg-white/10 px-4 py-3 text-sm text-white/70">Registration is closed</p>;
  }

  return (
    <Card variant="ink" className="relative overflow-hidden p-6 sm:p-8">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[#3e9a80] opacity-25 blur-[100px]" />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[0.8125rem] font-medium text-white/55">
            {finished ? "This event has ended" : e.status === "live" ? "Live now. Closes in" : "Starts in"}
          </p>
          {finished ? (
            <p className="display mt-2 text-[1.75rem] font-bold text-white">{formatDateTime(e.ends_at)}</p>
          ) : (
            <DigitCountdown to={e.status === "live" ? e.ends_at : e.starts_at} className="mt-3" />
          )}
        </div>
        <div className="flex flex-col items-start gap-3 lg:items-end">
          {submitted && (
            <div className="flex items-center gap-6 rounded-2xl bg-white/[0.07] px-5 py-4 ring-1 ring-white/10">
              <div>
                <p className="text-[0.75rem] text-white/50">Your score</p>
                <p className="display text-[1.875rem] font-bold tabular-nums text-white">{reg?.score}</p>
              </div>
              {reg?.rank && (
                <div>
                  <p className="text-[0.75rem] text-white/50">Rank</p>
                  <p className="display text-[1.875rem] font-bold tabular-nums text-white">#{reg.rank}</p>
                </div>
              )}
              {reg?.attempt_id && (
                <Button asChild size="sm" className="bg-white text-[#101318] shadow-none hover:bg-white/90"><Link href={`/results/${reg.attempt_id}`}>Review</Link></Button>
              )}
            </div>
          )}
          {action}
          {finished && e.replay_mock && <p className="text-[0.75rem] text-white/50">Replays are timed like the real thing but don&apos;t change the leaderboard.</p>}
        </div>
      </div>
    </Card>
  );
}

function Leaderboard({ slug, live, finished }: { slug: string; live: boolean; finished: boolean }) {
  const { status: auth } = useAuth();
  const q = useQuery({
    queryKey: ["leaderboard", slug, auth],
    queryFn: () => api.leaderboard(slug),
    enabled: auth !== "loading",
    refetchInterval: live ? 15_000 : false,
  });
  return (
    <Card id="leaderboard" className="scroll-mt-24 overflow-hidden">
      <div className="flex items-center justify-between gap-3 p-5 sm:p-6">
        <h2 className="text-[0.9375rem] font-semibold">{finished ? "Final standings" : "Leaderboard"}</h2>
        {live && <span className="flex items-center gap-1.5 text-[0.75rem] text-muted"><span className="size-1.5 animate-pulse rounded-full bg-danger" /> Updates every 15 s</span>}
        {q.data && !live && <span className="text-[0.75rem] text-subtle">{q.data.participants_finished} finished</span>}
      </div>
      {q.isPending ? (
        <div className="space-y-2 px-5 pb-5 sm:px-6">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-11" />)}</div>
      ) : q.isError ? (
        <div className="px-5 pb-5 sm:px-6"><ErrorState error={q.error} onRetry={() => q.refetch()} /></div>
      ) : q.data.rows.length === 0 ? (
        <div className="px-5 pb-5 sm:px-6">
          <EmptyState icon={Trophy} title="No results yet" description="Ranks appear the moment students submit their papers." />
        </div>
      ) : (
        <ol className="border-t border-line">
          {q.data.rows.map((r, i) => (
            <li key={`${r.rank}-${i}`} className={cn("flex items-center gap-4 border-b border-line px-5 py-3 last:border-0 sm:px-6", r.is_me && "bg-brand-soft")}>
              <span
                className={cn(
                  "display grid size-8 shrink-0 place-items-center rounded-full text-[0.8125rem] font-bold tabular-nums",
                  r.rank === 1 ? "bg-[#f5b400] text-[#3d2c00]" : r.rank === 2 ? "bg-[#c9ced6] text-[#2a2f37]" : r.rank === 3 ? "bg-[#d9925b] text-[#3a1f0a]" : "bg-surface-2 text-muted",
                )}
              >
                {r.rank ?? "—"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {r.name}
                  {r.is_me && <Badge variant="brand" className="ml-2">You</Badge>}
                </span>
                <span className="text-[0.75rem] text-muted">{r.city ?? "City not shared"}</span>
              </span>
              <span className="text-right">
                <span className="block text-sm font-semibold tabular-nums">{r.score ?? "—"}</span>
                <span className="text-[0.75rem] tabular-nums text-subtle">{r.duration_seconds != null ? formatDuration(r.duration_seconds) : ""}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
