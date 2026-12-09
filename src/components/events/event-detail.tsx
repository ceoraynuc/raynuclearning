"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarClock, CheckCircle2, Clock, FileQuestion, ShieldCheck, Sparkles, Trophy, Users } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import type { EventItem } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn, formatDateTime, formatDuration } from "@/lib/utils";
import { Countdown } from "./countdown";
import { EventStatusBadge, eventTypeLabel } from "./event-meta";

export function EventDetail({ slug }: { slug: string }) {
  const { status: auth } = useAuth();
  const q = useQuery({ queryKey: ["event", slug, auth], queryFn: () => api.event(slug), enabled: auth !== "loading" });

  if (q.isPending)
    return (
      <div className="mt-10 space-y-4" aria-busy="true">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-10 w-2/3" />
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-60 rounded-2xl" />
        </div>
      </div>
    );
  if (q.isError) {
    const e = q.error as ApiError;
    return <ErrorState className="mt-10" title={e.status === 404 ? "Event not found" : undefined} error={e} onRetry={e.status === 404 ? undefined : () => q.refetch()} />;
  }
  const e = q.data;

  return (
    <div className="pb-10">
      <Link href="/events" className="mt-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Events
      </Link>
      <header className="mt-6 border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="ink"><Trophy />{eventTypeLabel[e.type] ?? e.type}</Badge>
          <EventStatusBadge status={e.status} />
          {e.is_pro_only && <Badge variant="outline">Pro only</Badge>}
          {e.entry_test && <Badge>{e.entry_test.short_name} pattern</Badge>}
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{e.title}</h1>
        {e.description && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{e.description}</p>}
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="order-2 space-y-6 lg:order-1">
          <Card>
            <CardContent>
              <h2 className="font-semibold tracking-tight">Schedule</h2>
              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <Row icon={CalendarClock} label="Registration opens" value={formatDateTime(e.registration_opens_at)} />
                <Row icon={CalendarClock} label="Registration closes" value={formatDateTime(e.registration_closes_at)} />
                <Row icon={Clock} label="Live window" value={`${formatDateTime(e.starts_at)} – ${formatDateTime(e.ends_at)}`} />
                <Row icon={FileQuestion} label="Paper" value={`${e.questions_count ?? "—"} questions · ${e.duration_minutes} min`} />
                <Row icon={Users} label="Registered" value={`${e.registrations_count}${e.max_participants ? ` / ${e.max_participants}` : ""}`} />
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <h2 className="font-semibold tracking-tight">Rules</h2>
              <ul className="mt-4 space-y-3 text-sm text-muted">
                <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-fg" />Start any time during the live window. Your {e.duration_minutes}-minute timer runs on the server and the paper submits itself when time is up.</li>
                <li className="flex gap-3"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-fg" />One attempt per student. Answers and explanations stay hidden until you submit.</li>
                <li className="flex gap-3"><Sparkles className="mt-0.5 size-4 shrink-0 text-fg" />Raynuc AI is switched off during the event and opens on your review screen after you submit.</li>
                <li className="flex gap-3"><Trophy className="mt-0.5 size-4 shrink-0 text-fg" />Ranks are by score, then by time taken. The public leaderboard shows first name and city only.</li>
              </ul>
            </CardContent>
          </Card>
          <Leaderboard slug={e.slug} live={e.status === "live"} />
        </div>
        <aside className="order-1 lg:order-2">
          <ActionCard event={e} />
        </aside>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-subtle" aria-hidden />
      <div>
        <dt className="text-xs text-subtle">{label}</dt>
        <dd className="mt-0.5 font-medium">{value}</dd>
      </div>
    </div>
  );
}

function ActionCard({ event: e }: { event: EventItem }) {
  const { status: auth } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const qc = useQueryClient();

  const register = useMutation({
    mutationFn: () => api.registerEvent(e.slug),
    onSuccess: () => {
      toast.success("You're registered. See you at the start!");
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
      if (err.code === "already_submitted") toast.error("You've already submitted this event paper.");
      else if (err.code === "event_not_live") toast.error("The event isn't live right now.");
      else toast.error(err.message);
    },
  });
  const needLogin = () => router.push(`/login?next=${encodeURIComponent(pathname)}`);
  const reg = e.my_registration;
  const submitted = reg?.score !== null && reg?.score !== undefined;

  return (
    <Card className="lg:sticky lg:top-24">
      <CardContent>
        <p className="text-xs text-subtle">{e.status === "upcoming" ? "Starts in" : e.status === "live" ? "Live — closes in" : "This event has ended"}</p>
        {e.status !== "finished" ? (
          <Countdown to={e.status === "upcoming" ? e.starts_at : e.ends_at} className="mt-3 block" />
        ) : (
          <p className="mt-2 font-medium">{formatDateTime(e.ends_at)}</p>
        )}

        <div className="mt-6 space-y-3">
          {auth === "guest" ? (
            e.status !== "finished" && (
              <Button className="w-full" size="lg" onClick={needLogin}>Log in to register</Button>
            )
          ) : submitted ? (
            <div className="rounded-xl border border-line bg-surface-2 p-4">
              <p className="flex items-center gap-2 font-medium"><CheckCircle2 className="size-4 text-success" />Submitted</p>
              <p className="mt-1 text-sm text-muted">
                Score <span className="font-medium text-fg tabular-nums">{reg?.score}</span>
                {reg?.rank && <> · Rank <span className="font-medium text-fg tabular-nums">#{reg.rank}</span></>}
              </p>
              {reg?.attempt_id && (
                <Button asChild variant="secondary" size="sm" className="mt-3 w-full">
                  <Link href={`/results/${reg.attempt_id}`}>Review answers</Link>
                </Button>
              )}
            </div>
          ) : e.status === "live" && e.registered ? (
            <Button className="w-full" size="lg" loading={start.isPending} onClick={() => start.mutate()}>
              {reg?.attempt_id ? "Resume paper" : "Start paper"}
            </Button>
          ) : e.registered ? (
            <p className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 py-3 text-sm font-medium">
              <CheckCircle2 className="size-4 text-success" /> You&apos;re registered
            </p>
          ) : e.registration_open ? (
            <Button className="w-full" size="lg" loading={register.isPending} onClick={() => register.mutate()}>Register — it&apos;s free</Button>
          ) : (
            <p className="rounded-xl border border-line bg-surface-2 py-3 text-center text-sm text-muted">Registration is closed</p>
          )}
          {e.is_pro_only && auth !== "guest" && (
            <p className="text-center text-xs text-subtle">Pro event · <Link href="/pricing" className="underline underline-offset-2">see Pro</Link></p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function Leaderboard({ slug, live }: { slug: string; live: boolean }) {
  const { status: auth } = useAuth();
  const q = useQuery({
    queryKey: ["leaderboard", slug, auth],
    queryFn: () => api.leaderboard(slug),
    enabled: auth !== "loading",
    refetchInterval: live ? 15_000 : false,
  });
  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold tracking-tight">Leaderboard</h2>
          {live && <span className="text-xs text-subtle">Updates every 15 s</span>}
          {q.data && !live && <span className="text-xs text-subtle">{q.data.participants_finished} finished</span>}
        </div>
        <div className="mt-4">
          {q.isPending ? (
            <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : q.isError ? (
            <ErrorState error={q.error} onRetry={() => q.refetch()} />
          ) : q.data.rows.length === 0 ? (
            <EmptyState icon={Trophy} title="No results yet" description="Ranks appear here as soon as students submit their papers." />
          ) : (
            <div className="-mx-5 overflow-x-auto sm:-mx-6">
              <table className="w-full min-w-[420px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs text-subtle">
                    <th scope="col" className="py-2 pl-5 pr-2 font-medium sm:pl-6">Rank</th>
                    <th scope="col" className="px-2 py-2 font-medium">Name</th>
                    <th scope="col" className="px-2 py-2 font-medium">City</th>
                    <th scope="col" className="px-2 py-2 text-right font-medium">Score</th>
                    <th scope="col" className="py-2 pl-2 pr-5 text-right font-medium sm:pr-6">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.rows.map((r, i) => (
                    <tr key={`${r.rank}-${i}`} className={cn("border-b border-line last:border-0", r.is_me && "bg-surface-2 font-medium")}>
                      <td className="py-2.5 pl-5 pr-2 tabular-nums sm:pl-6">
                        {r.rank && r.rank <= 3 ? (
                          <span className="inline-grid size-6 place-items-center rounded-full bg-ink text-[11px] font-semibold text-ink-fg">{r.rank}</span>
                        ) : (
                          `#${r.rank ?? "—"}`
                        )}
                      </td>
                      <td className="px-2 py-2.5">{r.name}{r.is_me && <Badge variant="ink" className="ml-2">You</Badge>}</td>
                      <td className="px-2 py-2.5 text-muted">{r.city ?? "—"}</td>
                      <td className="px-2 py-2.5 text-right tabular-nums">{r.score ?? "—"}</td>
                      <td className="py-2.5 pl-2 pr-5 text-right tabular-nums text-muted sm:pr-6">{r.duration_seconds != null ? formatDuration(r.duration_seconds) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
