"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CloudOff, Flag, Grid3x3, Loader2, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import type { Attempt } from "@/lib/api/types";
import { QuestionView } from "@/components/quiz/question-view";
import { RaynucPanel } from "@/components/raynuc/raynuc-panel";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, SheetContent } from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatDuration } from "@/lib/utils";

type Ans = { selected: string | null; flagged: boolean };
type SaveState = "idle" | "saving" | "saved" | "offline";

function Palette({
  sections, answers, current, onJump,
}: {
  sections: { name: string; start: number; end: number }[];
  answers: Ans[];
  current: number;
  onJump: (i: number) => void;
}) {
  return (
    <div className="space-y-5">
      {sections.map((s) => (
        <div key={s.name}>
          <p className="mb-2 flex items-center justify-between text-xs font-medium text-muted">
            <span className="truncate">{s.name}</span>
            <span className="font-mono">{answers.slice(s.start, s.end).filter((a) => a.selected).length}/{s.end - s.start}</span>
          </p>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-6 xl:grid-cols-8">
            {Array.from({ length: s.end - s.start }).map((_, k) => {
              const i = s.start + k;
              const a = answers[i];
              return (
                <button
                  key={i}
                  onClick={() => onJump(i)}
                  aria-label={`Question ${i + 1}${a.selected ? ", answered" : ", not answered"}${a.flagged ? ", flagged" : ""}`}
                  aria-current={i === current ? "step" : undefined}
                  className={cn(
                    "relative aspect-square rounded-md border font-mono text-[11px] tabular-nums transition",
                    a.selected ? "border-ink bg-ink text-ink-fg" : "border-line text-muted hover:border-line-strong",
                    i === current && "ring-2 ring-ink ring-offset-2 ring-offset-surface",
                  )}
                >
                  {i + 1}
                  {a.flagged && <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-warn ring-2 ring-surface" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line pt-4 text-[11px] text-muted">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm bg-ink" /> Answered</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-line" /> Not answered</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-warn" /> Flagged</span>
      </div>
    </div>
  );
}

export function ExamRunner({ id }: { id: number }) {
  const router = useRouter();
  const q = useQuery({
    queryKey: ["exam", id],
    queryFn: async () => {
      const a = await api.attempt(id);
      // Server clock minus client clock, so the countdown follows the server.
      return { ...a, clockOffset: Date.parse(a.server_time) - Date.now() };
    },
    refetchOnWindowFocus: false,
    staleTime: 0,
  });
  const attempt = q.data as (Attempt & { clockOffset: number }) | undefined;
  const items = useMemo(() => attempt?.items || [], [attempt]);

  const [answers, setAnswers] = useState<Ans[]>([]);
  const [index, setIndex] = useState(0);
  const [initFor, setInitFor] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [save, setSave] = useState<SaveState>("idle");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const shownAt = useRef(0);
  const pendingSaves = useRef(new Map<number, Ans>());
  const submittedRef = useRef(false);

  if (attempt && initFor !== attempt.id) {
    setInitFor(attempt.id);
    setAnswers(items.map((it) => ({ selected: it.selected_option, flagged: it.flagged })));
    const firstOpen = items.findIndex((it) => !it.selected_option);
    setIndex(firstOpen === -1 ? 0 : firstOpen);
  }

  useEffect(() => {
    if (attempt?.status === "submitted") router.replace(`/results/${attempt.id}`);
  }, [attempt, router]);

  // Sections in paper order.
  const sections = useMemo(() => {
    const out: { name: string; start: number; end: number; minutes: number | null }[] = [];
    items.forEach((it, i) => {
      const name = it.section?.name || "Questions";
      const last = out[out.length - 1];
      if (last && last.name === name) last.end = i + 1;
      else out.push({ name, start: i, end: i + 1, minutes: it.section?.duration_minutes ?? null });
    });
    return out;
  }, [items]);
  const currentSection = sections.find((s) => index >= s.start && index < s.end);

  // Clock
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    shownAt.current = Date.now();
  }, [index]);

  const remaining = attempt?.expires_at ? Math.max(0, (Date.parse(attempt.expires_at) - (now + attempt.clockOffset)) / 1000) : null;

  const flush = useCallback(async () => {
    if (!attempt) return;
    const entries = [...pendingSaves.current.entries()];
    if (!entries.length) return;
    setSave("saving");
    for (const [i, a] of entries) {
      try {
        await api.answer(attempt.id, {
          question_id: items[i].question.id,
          selected_option: a.selected,
          flagged: a.flagged,
          time_spent_seconds: Math.round((Date.now() - shownAt.current) / 1000),
        });
        if (pendingSaves.current.get(i) === a) pendingSaves.current.delete(i);
      } catch (e) {
        if (e instanceof ApiError && (e.code === "time_up" || e.code === "already_submitted")) {
          pendingSaves.current.clear();
          router.replace(`/results/${attempt.id}`);
          return;
        }
        setSave("offline");
        return;
      }
    }
    setSave(pendingSaves.current.size ? "offline" : "saved");
  }, [attempt, items, router]);

  // Retry unsaved answers every 5 s when offline.
  useEffect(() => {
    if (save !== "offline") return;
    const t = window.setInterval(() => void flush(), 5000);
    return () => window.clearInterval(t);
  }, [save, flush]);

  const update = useCallback(
    (i: number, patch: Partial<Ans>) => {
      const value = { ...answers[i], ...patch };
      pendingSaves.current.set(i, value);
      setAnswers((prev) => {
        const next = [...prev];
        next[i] = value;
        return next;
      });
      void flush();
    },
    [answers, flush],
  );

  const submit = useCallback(async () => {
    if (!attempt || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    await flush();
    try {
      await api.submit(attempt.id);
    } catch (e) {
      // Time-up auto-submits on the server; anything else is a real failure.
      if (!(e instanceof ApiError && ["already_submitted", "time_up"].includes(e.code))) {
        toast.error(e instanceof ApiError ? e.message : "Couldn't submit — check your connection and try again.");
        submittedRef.current = false;
        setSubmitting(false);
        return;
      }
    }
    router.replace(`/results/${attempt.id}`);
  }, [attempt, flush, router]);

  // Auto-submit at zero.
  useEffect(() => {
    if (remaining !== null && remaining <= 0 && attempt && !submittedRef.current) {
      toast("Time's up — submitting your paper");
      void submit();
    }
  }, [remaining, attempt, submit]);

  // Leave protection.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (!submittedRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);

  // Keyboard: ←/→ navigate, F flag.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, [role=dialog], aside")) return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(items.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
      if (e.key.toLowerCase() === "f" && answers[index]) update(index, { flagged: !answers[index].flagged });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length, index, answers, update]);

  if (q.isError) return <div className="mx-auto max-w-xl px-4 py-20"><ErrorState error={q.error} onRetry={() => q.refetch()} /></div>;
  if (!attempt || !answers.length) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10" aria-busy="true">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="mt-8 h-24 w-full" />
        <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}</div>
      </div>
    );
  }

  const item = items[index];
  const a = answers[index];
  const answered = answers.filter((x) => x.selected).length;
  const flagged = answers.filter((x) => x.flagged).length;
  const low = remaining !== null && remaining < 300;
  const isEvent = attempt.mode === "event";

  return (
    <div className="min-h-dvh bg-bg">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-3 sm:px-6">
          <Logo compact className="pointer-events-none" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{attempt.title}</p>
            <p className="hidden truncate text-xs text-muted sm:block">
              {isEvent ? "Live event" : "University mock"} · {answered}/{items.length} answered{flagged ? ` · ${flagged} flagged` : ""}
            </p>
          </div>
          <div className="hidden items-center gap-1.5 text-xs text-muted sm:flex" aria-live="polite">
            {save === "saving" && <><Loader2 className="size-3.5 animate-spin" /> Saving</>}
            {save === "saved" && <><Check className="size-3.5" /> Saved</>}
            {save === "offline" && <span className="flex items-center gap-1.5 text-warn"><CloudOff className="size-3.5" /> Offline — retrying</span>}
          </div>
          {remaining !== null && (
            <div
              role="timer"
              aria-label={`Time remaining ${formatDuration(remaining)}`}
              className={cn("rounded-full border px-3 py-1 font-mono text-sm tabular-nums", low ? "border-danger bg-danger-bg text-danger" : "border-line")}
            >
              {formatDuration(remaining)}
            </div>
          )}
          <Button size="sm" onClick={() => setConfirmOpen(true)}>Submit</Button>
        </div>
        {/* Section tabs */}
        {sections.length > 1 && (
          <nav aria-label="Sections" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 pb-2 sm:px-6">
            {sections.map((s) => {
              const active = s === currentSection;
              return (
                <button
                  key={s.name}
                  onClick={() => setIndex(s.start)}
                  className={cn("shrink-0 rounded-full px-3 py-1 text-xs transition", active ? "bg-ink text-ink-fg" : "text-muted hover:bg-surface-2 hover:text-fg")}
                >
                  {s.name}
                  <span className="ml-1.5 font-mono opacity-60">{answers.slice(s.start, s.end).filter((x) => x.selected).length}/{s.end - s.start}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-28 pt-8 sm:px-6 lg:grid-cols-[1fr_300px]">
        <main id="main" className="min-w-0">
          {currentSection && (
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">
              {currentSection.name}
              {currentSection.minutes ? ` · suggested ${currentSection.minutes} min` : ""}
            </p>
          )}
          <QuestionView
            key={item.question.id}
            question={item.question}
            number={index + 1}
            total={items.length}
            selected={a.selected}
            onSelect={(k) => update(index, { selected: a.selected === k ? null : k })}
            headerExtra={
              <Button
                variant={a.flagged ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={a.flagged}
                onClick={() => update(index, { flagged: !a.flagged })}
                className={cn(a.flagged && "border-warn text-warn")}
              >
                <Flag /> {a.flagged ? "Flagged" : "Flag"}
              </Button>
            }
          />
          <div className="mt-8 flex items-center justify-between gap-2">
            <Button variant="ghost" onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0}>
              <ArrowLeft /> <span className="hidden sm:inline">Previous</span>
            </Button>
            <div className="flex gap-2">
              {a.selected && (
                <Button variant="ghost" size="sm" onClick={() => update(index, { selected: null })}>Clear</Button>
              )}
              <Button variant="secondary" className="lg:hidden" onClick={() => setPaletteOpen(true)}>
                <Grid3x3 /> {index + 1}/{items.length}
              </Button>
            </div>
            {index < items.length - 1 ? (
              <Button onClick={() => setIndex(index + 1)}>
                <span className="hidden sm:inline">Save &amp; next</span><span className="sm:hidden">Next</span> <ArrowRight />
              </Button>
            ) : (
              <Button onClick={() => setConfirmOpen(true)}>Review &amp; submit</Button>
            )}
          </div>
          <p className="mt-6 hidden text-xs text-subtle sm:block">Keys: 1–4 / A–D choose · ← → move · F flag. Click a chosen option again to clear it.</p>
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-32 rounded-2xl border border-line bg-surface p-5">
            <p className="mb-4 text-sm font-semibold">Question palette</p>
            <div className="max-h-[calc(100dvh-16rem)] overflow-y-auto pr-1">
              <Palette sections={sections} answers={answers} current={index} onJump={setIndex} />
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile palette */}
      <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <SheetContent title="Question palette" className="p-5">
          <p className="mb-4 text-sm font-semibold">Question palette</p>
          <div className="overflow-y-auto">
            <Palette sections={sections} answers={answers} current={index} onJump={(i) => { setIndex(i); setPaletteOpen(false); }} />
          </div>
        </SheetContent>
      </Dialog>

      {/* Submit confirmation */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent title="Submit your paper?" description="You can't change answers after submitting. Results, explanations and Raynuc open right after.">
          <dl className="grid grid-cols-3 gap-3 text-center">
            {[
              ["Answered", answered],
              ["Not answered", items.length - answered],
              ["Flagged", flagged],
            ].map(([l, v]) => (
              <div key={l} className="rounded-xl border border-line p-3">
                <dt className="text-xs text-muted">{l}</dt>
                <dd className="mt-1 font-display text-2xl tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          {remaining !== null && <p className="mt-4 text-sm text-muted">Time left: <span className="font-mono text-fg">{formatDuration(remaining)}</span></p>}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>Keep working</Button>
            <Button onClick={submit} loading={submitting}>Submit now</Button>
          </div>
        </DialogContent>
      </Dialog>

      <RaynucPanel
        context={{ questionId: item.question.id, attemptId: attempt.id, number: index + 1, label: item.question.subject?.name || "", selected: a.selected, answered: false, wrong: false }}
        locked
        open={panelOpen}
        onOpenChange={setPanelOpen}
      />
    </div>
  );
}
