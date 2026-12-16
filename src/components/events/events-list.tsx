"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarClock, CheckCircle2, ChevronRight, Clock, RotateCcw, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { EventItem } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Segmented } from "@/components/ui/tabs";
import { formatDate, formatDateTime } from "@/lib/utils";
import { Countdown, DigitCountdown } from "./countdown";
import { EventStatusBadge, eventTypeLabel } from "./event-meta";

type Tab = "now" | "past";
type Kind = "" | "prepathon" | "mockathon";

function Featured({ e }: { e: EventItem }) {
  const live = e.status === "live";
  return (
    <Card variant="ink" className="relative overflow-hidden p-6 sm:p-8">
      <div aria-hidden className="pointer-events-none absolute -left-20 -top-28 size-80 rounded-full bg-[#3e9a80] opacity-25 blur-[100px]" />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <div className="flex flex-wrap gap-1.5">
            {live ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ff4d55] px-1.5 py-0.5 text-[0.6875rem] font-semibold text-white"><span className="size-1.5 animate-pulse rounded-full bg-white" /> Live now</span>
            ) : (
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-white/80">Next up</span>
            )}
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-white/80">{eventTypeLabel[e.type]}</span>
            {e.entry_test && <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-white/80">{e.entry_test.short_name} pattern</span>}
          </div>
          <h2 className="display mt-4 max-w-lg text-[1.875rem] font-bold leading-tight text-white sm:text-[2.25rem]">{e.title}</h2>
          {e.description && <p className="mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-white/60">{e.description}</p>}
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-white/60">
            <span className="flex items-center gap-1.5"><CalendarClock className="size-4" /> {formatDateTime(e.starts_at)}</span>
            <span className="flex items-center gap-1.5"><Clock className="size-4" /> {e.duration_minutes} min paper</span>
            <span className="flex items-center gap-1.5"><Users className="size-4" /> {e.registrations_count} registered</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button asChild size="lg" className="bg-white text-[#101318] shadow-none hover:bg-white/90">
              <Link href={`/events/${e.slug}`}>{live ? "Open the paper" : e.registered ? "You're registered" : "Register free"}</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="text-white/80 hover:bg-white/10 hover:text-white">
              <Link href={`/events/${e.slug}#leaderboard`}>Leaderboard</Link>
            </Button>
          </div>
        </div>
        <div>
          <p className="mb-2 text-[0.75rem] font-medium text-white/50">{live ? "Closes in" : "Starts in"}</p>
          <DigitCountdown to={live ? e.ends_at : e.starts_at} />
        </div>
      </div>
    </Card>
  );
}

function Row({ e }: { e: EventItem }) {
  const finished = e.status === "finished";
  return (
    <Link href={`/events/${e.slug}`} className="group flex items-center gap-4 rounded-[20px] bg-surface p-4 shadow-sm ring-1 ring-line transition hover:ring-line-strong sm:p-5">
      <div className="grid w-14 shrink-0 place-items-center rounded-2xl bg-surface-2 py-2 text-center">
        <span className="text-[0.6875rem] font-semibold text-danger">{formatDate(e.starts_at, { month: "short" })}</span>
        <span className="display text-[1.375rem] font-bold leading-none tabular-nums">{new Date(e.starts_at).getDate()}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <EventStatusBadge status={e.status} />
          <Badge variant="outline">{eventTypeLabel[e.type]}</Badge>
          {e.is_pro_only && <Badge variant="pro">Pro</Badge>}
          {e.registered && !finished && <Badge variant="success"><CheckCircle2 /> Registered</Badge>}
        </div>
        <p className="mt-1.5 truncate text-[0.9375rem] font-semibold">{e.title}</p>
        <p className="text-[0.8125rem] text-muted">
          {e.entry_test ? `${e.entry_test.short_name} pattern, ` : ""}
          {e.duration_minutes} min, {e.registrations_count} registered
        </p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        {finished ? (
          <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-brand"><RotateCcw className="size-4" /> Results and replay</span>
        ) : (
          <>
            <p className="text-[0.75rem] text-subtle">{e.status === "live" ? "Closes in" : "Starts in"}</p>
            <Countdown to={e.status === "live" ? e.ends_at : e.starts_at} className="text-[0.9375rem] font-semibold" />
          </>
        )}
      </div>
      <ChevronRight className="size-4 shrink-0 text-subtle transition group-hover:translate-x-0.5" />
    </Link>
  );
}

export function EventsList() {
  const { status: auth } = useAuth();
  const [tab, setTab] = useState<Tab>("now");
  const [kind, setKind] = useState<Kind>("");
  const q = useQuery({ queryKey: ["events", "all", auth], queryFn: () => api.events(), enabled: auth !== "loading" });

  if (q.isPending)
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-72 rounded-[20px]" />
        <Skeleton className="h-24 rounded-[20px]" />
      </div>
    );
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;

  const all = q.data.filter((e) => !kind || e.type === kind);
  const current = all.filter((e) => e.status !== "finished").sort((a, b) => (a.status === "live" ? -1 : b.status === "live" ? 1 : a.starts_at.localeCompare(b.starts_at)));
  const past = all.filter((e) => e.status === "finished").sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  const [featured, ...rest] = current;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented<Tab>
          label="When"
          value={tab}
          onChange={setTab}
          options={[
            { value: "now", label: `Live and upcoming${current.length ? ` (${current.length})` : ""}` },
            { value: "past", label: `Past${past.length ? ` (${past.length})` : ""}` },
          ]}
        />
        <Segmented<Kind>
          label="Event type"
          value={kind}
          onChange={setKind}
          options={[
            { value: "", label: "All" },
            { value: "prepathon", label: "Prepathon" },
            { value: "mockathon", label: "Mockathon" },
          ]}
        />
      </div>

      {tab === "now" ? (
        current.length === 0 ? (
          <EmptyState icon={CalendarClock} title="Nothing scheduled right now" description="New Prepathons and Mockathons appear here with a countdown. Past papers can be replayed meanwhile." action={<Button variant="secondary" onClick={() => setTab("past")}>See past events</Button>} />
        ) : (
          <div className="space-y-4">
            <Featured e={featured} />
            {rest.length > 0 && <div className="space-y-3">{rest.map((e) => <Row key={e.id} e={e} />)}</div>}
          </div>
        )
      ) : past.length === 0 ? (
        <EmptyState icon={RotateCcw} title="No past events yet" description="When an event ends, its final leaderboard and paper stay here for you to replay." />
      ) : (
        <div className="space-y-3">{past.map((e) => <Row key={e.id} e={e} />)}</div>
      )}

      <Card variant="muted" className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <p className="text-[0.9375rem] font-semibold">Prepathon</p>
          <p className="mt-1 text-sm text-muted">A topic-focused paper on a set day. Good for checking one area against everyone else preparing.</p>
        </div>
        <div>
          <p className="text-[0.9375rem] font-semibold">Mockathon</p>
          <p className="mt-1 text-sm text-muted">A full paper on a university&apos;s pattern in a fixed window, ranked on a live leaderboard.</p>
        </div>
      </Card>
    </div>
  );
}
