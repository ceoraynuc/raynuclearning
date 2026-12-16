"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Bookmark, Grid3x3 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import type { Attempt } from "@/lib/api/types";
import { QuestionView } from "@/components/quiz/question-view";
import { RaynucPanel } from "@/components/raynuc/raynuc-panel";
import { Dock, FocusTopBar, Palette, SubmitDialog, type PaletteAnswer } from "@/components/exam/focus-chrome";
import { Button } from "@/components/ui/button";
import { Dialog, SheetContent } from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { clearSprint, readSprint, writeSprint, type SprintRecord } from "./storage";

export function SprintRunner({ id }: { id: number }) {
  const router = useRouter();
  const q = useQuery({
    queryKey: ["sprint", id],
    queryFn: async () => {
      const a = await api.attempt(id);
      return { ...a, clockOffset: Date.parse(a.server_time) - Date.now() };
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });
  const attempt = q.data as (Attempt & { clockOffset: number }) | undefined;
  const items = useMemo(() => attempt?.items || [], [attempt]);

  const [rec, setRec] = useState<SprintRecord | null>(null);
  const [answers, setAnswers] = useState<PaletteAnswer[]>([]);
  const [index, setIndex] = useState(0);
  const [initFor, setInitFor] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [checking, setChecking] = useState<number | null>(null);
  const times = useRef<number[]>([]);
  const shownAt = useRef(0);
  const submittedRef = useRef(false);

  // Restore (or create) the device-side record once the paper loads.
  if (attempt && initFor !== attempt.id) {
    setInitFor(attempt.id);
    const stored = typeof window !== "undefined" ? readSprint(attempt.id) : null;
    const fallback: SprintRecord = {
      minutes: Math.max(1, Math.round((items.length * 40) / 60)),
      begin: Date.parse(attempt.started_at),
    };
    const r = stored ?? fallback;
    setRec(r);
    setAnswers(
      items.map((it, i) => ({
        selected: r.answers?.[i]?.selected ?? it.selected_option ?? null,
        flagged: r.answers?.[i]?.flagged ?? false,
      })),
    );
    const firstOpen = (r.answers ?? []).findIndex((x) => !x?.selected);
    setIndex(firstOpen > 0 ? firstOpen : 0);
  }

  useEffect(() => {
    if (rec && !times.current.length) times.current = rec.times ?? items.map(() => 0);
  }, [rec, items]);

  useEffect(() => {
    if (attempt?.status === "submitted") {
      clearSprint(attempt.id);
      router.replace(`/results/${attempt.id}`);
    }
  }, [attempt, router]);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  // Track time spent on each question.
  useEffect(() => {
    shownAt.current = Date.now();
    return () => {
      if (times.current.length) times.current[index] = (times.current[index] ?? 0) + Math.round((Date.now() - shownAt.current) / 1000);
    };
  }, [index]);

  // Persist selections on this device.
  useEffect(() => {
    if (attempt && rec && answers.length) writeSprint(attempt.id, { ...rec, answers, times: times.current });
  }, [attempt, rec, answers, index]);

  const remaining = attempt && rec ? Math.max(0, (rec.begin + rec.minutes * 60_000 - (now + attempt.clockOffset)) / 1000) : null;

  const update = useCallback((i: number, patch: Partial<PaletteAnswer>) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], ...patch };
      return next;
    });
  }, []);

  const submit = useCallback(async () => {
    if (!attempt || submittedRef.current) return;
    submittedRef.current = true;
    times.current[index] = (times.current[index] ?? 0) + Math.round((Date.now() - shownAt.current) / 1000);
    shownAt.current = Date.now();
    const toSend = items.map((it, i) => ({ it, i })).filter(({ it, i }) => answers[i]?.selected && !it.selected_option);
    setChecking(0);
    let limitHit = false;
    for (let k = 0; k < toSend.length; k++) {
      const { it, i } = toSend[k];
      try {
        await api.answer(attempt.id, { question_id: it.question.id, selected_option: answers[i].selected, time_spent_seconds: times.current[i] ?? 0 });
      } catch (e) {
        if (e instanceof ApiError && e.code === "plan_limit_reached") {
          limitHit = true;
          break;
        }
        if (!(e instanceof ApiError && e.status === 422)) {
          toast.error(e instanceof ApiError ? e.message : "Couldn't send your answers. Check your connection and try again.");
          submittedRef.current = false;
          setChecking(null);
          return;
        }
      }
      setChecking(k + 1);
    }
    if (limitHit) toast("You reached today's practice limit, so only some answers were marked.");
    try {
      await api.submit(attempt.id);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 422)) {
        toast.error(e instanceof ApiError ? e.message : "Couldn't submit. Try again.");
        submittedRef.current = false;
        setChecking(null);
        return;
      }
    }
    clearSprint(attempt.id);
    router.replace(`/results/${attempt.id}`);
  }, [attempt, items, answers, index, router]);

  useEffect(() => {
    if (remaining !== null && remaining <= 0 && attempt && !submittedRef.current) {
      toast("Time's up. Marking your sprint.");
      void submit();
    }
  }, [remaining, attempt, submit]);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (!submittedRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);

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

  const sections = useMemo(() => [{ name: "Questions", start: 0, end: items.length }], [items.length]);

  if (q.isError) return <div className="mx-auto max-w-xl px-4 py-20"><ErrorState error={q.error} onRetry={() => q.refetch()} /></div>;
  if (!attempt || !answers.length) {
    return (
      <div aria-busy="true">
        <div className="h-16 border-b border-line bg-surface" />
        <div className="mx-auto max-w-[720px] px-4 py-12">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-6 h-16 w-full" />
          <div className="mt-8 space-y-2.5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}</div>
        </div>
      </div>
    );
  }

  const item = items[index];
  const a = answers[index];
  const answered = answers.filter((x) => x.selected).length;
  const flagged = answers.filter((x) => x.flagged).length;
  const subjectName = item.question.subject?.name;

  return (
    <div className="min-h-dvh">
      <FocusTopBar
        title={`${subjectName ?? "Timed"} sprint`}
        kind="Timed sprint"
        progress={`${answered} of ${items.length} answered`}
        seconds={remaining}
        save="local"
        onSubmit={() => setConfirmOpen(true)}
      />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-40 pt-8 sm:px-6 sm:pt-12 lg:grid-cols-[1fr_300px]">
        <main id="main" className="mx-auto w-full min-w-0 max-w-[720px]">
          <QuestionView
            key={item.question.id}
            size="lg"
            question={item.question}
            number={index + 1}
            total={items.length}
            selected={a.selected}
            onSelect={(k) => update(index, { selected: a.selected === k ? null : k })}
          />
          <p className="mt-8 hidden text-[0.75rem] text-subtle sm:block">
            You can change answers until you submit. Choose an answer again to clear it. Press F to mark for review.
          </p>
        </main>
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-line">
            <p className="mb-4 flex items-baseline justify-between">
              <span className="text-[0.9375rem] font-semibold">All questions</span>
              <span className="text-[0.75rem] tabular-nums text-muted">{answered} of {items.length}</span>
            </p>
            <Palette sections={sections} answers={answers} current={index} onJump={setIndex} />
          </div>
        </aside>
      </div>

      <Dock>
        <Button variant="ghost" onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0} aria-label="Previous question">
          <ArrowLeft /> <span className="hidden sm:inline">Previous</span>
        </Button>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            aria-pressed={a.flagged}
            onClick={() => update(index, { flagged: !a.flagged })}
            className={cn(a.flagged && "bg-warn-bg text-warn hover:bg-warn-bg")}
          >
            <Bookmark className={cn(a.flagged && "fill-current")} /> <span className="hidden sm:inline">{a.flagged ? "Marked for review" : "Mark for review"}</span>
          </Button>
          <Button variant="ghost" className="lg:hidden" onClick={() => setPaletteOpen(true)} aria-label="All questions">
            <Grid3x3 /> <span className="tabular-nums">{index + 1}/{items.length}</span>
          </Button>
        </div>
        {index < items.length - 1 ? (
          <Button onClick={() => setIndex(index + 1)}>Next <ArrowRight /></Button>
        ) : (
          <Button onClick={() => setConfirmOpen(true)}>Finish</Button>
        )}
      </Dock>

      <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <SheetContent title="All questions" className="p-5">
          <p className="mb-4 text-[0.9375rem] font-semibold">All questions</p>
          <Palette sections={sections} answers={answers} current={index} onJump={(i) => { setIndex(i); setPaletteOpen(false); }} />
        </SheetContent>
      </Dialog>

      <SubmitDialog
        open={confirmOpen}
        onOpenChange={(o) => checking === null && setConfirmOpen(o)}
        answered={answered}
        total={items.length}
        flagged={flagged}
        seconds={remaining}
        onSubmit={submit}
        submitting={checking !== null}
        note={checking !== null ? `Marking your answers, ${checking} of ${answered} sent.` : "Your answers are marked when you submit. Then you'll see your score and every explanation."}
      />

      <RaynucPanel
        context={{ questionId: item.question.id, attemptId: attempt.id, number: index + 1, label: subjectName || "", selected: a.selected, answered: false, wrong: false }}
        locked
        lockedReason="Sprints are timed, so Raynuc waits until you submit. Then it can explain every question."
        open={panelOpen}
        onOpenChange={setPanelOpen}
        launcherClassName="bottom-24 lg:bottom-6"
      />
    </div>
  );
}
