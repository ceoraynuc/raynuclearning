"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, CheckCircle2, Clock, Trophy, Users } from "lucide-react";
import { api } from "@/lib/api/client";
import type { EventItem } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn, formatDateTime } from "@/lib/utils";
import { Countdown } from "./countdown";
import { EventStatusBadge, eventTypeLabel } from "./event-meta";

const STATUS = [
  { key: "", label: "All" },
  { key: "live", label: "Live" },
  { key: "upcoming", label: "Upcoming" },
  { key: "finished", label: "Finished" },
];
const TYPES = [
  { key: "", label: "All events" },
  { key: "prepathon", label: "Prepathon" },
  { key: "mockathon", label: "Mockathon" },
];

function Chips({ items, value, onChange, label }: { items: { key: string; label: string }[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 overflow-x-auto">
      {items.map((i) => (
        <button
          key={i.key}
          role="radio"
          aria-checked={value === i.key}
          onClick={() => onChange(i.key)}
          className={cn(
            "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition",
            value === i.key ? "border-ink bg-ink text-ink-fg" : "border-line bg-surface text-muted hover:text-fg",
          )}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}

export function EventsList() {
  const { status: auth } = useAuth();
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const q = useQuery({
    queryKey: ["events", status, type, auth],
    queryFn: () => api.events({ status: status || undefined, type: type || undefined }),
    enabled: auth !== "loading",
  });

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
        <Chips items={STATUS} value={status} onChange={setStatus} label="Event status" />
        <Chips items={TYPES} value={type} onChange={setType} label="Event type" />
      </div>
      <div className="mt-6">
        {q.isPending ? (
          <CardGridSkeleton count={3} className="lg:grid-cols-2" />
        ) : q.isError ? (
          <ErrorState error={q.error} onRetry={() => q.refetch()} />
        ) : q.data.length === 0 ? (
          <EmptyState icon={CalendarClock} title="No events here yet" description="New Prepathons and Mockathons are announced regularly. Check back soon." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {q.data.map((e) => <EventCard key={e.slug} event={e} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function EventCard({ event: e }: { event: EventItem }) {
  return (
    <Link href={`/events/${e.slug}`} className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-line-strong hover:shadow-soft sm:p-6">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="ink"><Trophy />{eventTypeLabel[e.type] ?? e.type}</Badge>
        <EventStatusBadge status={e.status} />
        {e.is_pro_only && <Badge variant="outline">Pro</Badge>}
        {e.entry_test && <Badge>{e.entry_test.short_name}</Badge>}
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">{e.title}</h3>
      {e.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{e.description}</p>}
      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
        <div>
          <p className="text-xs text-subtle">{e.status === "upcoming" ? "Starts in" : e.status === "live" ? "Ends in" : "Ended"}</p>
          <p className="mt-0.5 font-medium tabular-nums">
            {e.status === "upcoming" ? <Countdown to={e.starts_at} compact /> : e.status === "live" ? <Countdown to={e.ends_at} compact /> : formatDateTime(e.ends_at)}
          </p>
        </div>
        <div>
          <p className="text-xs text-subtle">Window</p>
          <p className="mt-0.5 font-medium">{formatDateTime(e.starts_at)}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{e.duration_minutes} min paper</span>
        <span className="inline-flex items-center gap-1"><Users className="size-3.5" />{e.registrations_count} registered</span>
        {e.registered ? (
          <span className="inline-flex items-center gap-1 font-medium text-success"><CheckCircle2 className="size-3.5" />You&apos;re registered</span>
        ) : e.registration_open ? (
          <span className="font-medium text-fg">Registration open</span>
        ) : null}
      </div>
    </Link>
  );
}
