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
import { Button } from "@/components/ui/button";
import { Dialog, SheetContent } from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Dock, FocusTopBar, Palette, SectionBar, SubmitDialog, type SaveState } from "./focus-chrome";

type Ans = { selected: string | null; flagged: boolean };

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
  const isEvent = attempt.mode === "event";

  return (
    <div className="min-h-dvh">
      <FocusTopBar
        title={attempt.title}
        kind={isEvent ? "Live event" : "Grand test"}
        progress={`${answered} of ${items.length} answered`}
        seconds={remaining}
        save={save}
        onSubmit={() => setConfirmOpen(true)}
      >
        <SectionBar sections={sections} answers={answers} current={currentSection} onJump={setIndex} />
      </FocusTopBar>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-40 pt-8 sm:px-6 sm:pt-12 lg:grid-cols-[1fr_320px]">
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
            Press 1 to 4 or A to D to choose, the arrow keys to move, and F to mark for review. Choose an answer again to clear it.
          </p>
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-36 rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-line">
            <p className="mb-4 flex items-baseline justify-between">
              <span className="text-[0.9375rem] font-semibold">All questions</span>
              <span className="text-[0.75rem] text-muted tabular-nums">{answered} of {items.length}</span>
            </p>
            <div className="max-h-[calc(100dvh-17rem)] overflow-y-auto pr-1">
              <Palette sections={sections} answers={answers} current={index} onJump={setIndex} />
            </div>
          </div>
        </aside>
      </div>

      <Dock>
        <Button variant="ghost" onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0} aria-label="Previous question">
          <ArrowLeft /> <span className="hidden sm:inline">Previous</span>
        </Button>
        <div className="flex items-center gap-1">
          <Button
            variant={a.flagged ? "soft" : "ghost"}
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
          <Button onClick={() => setIndex(index + 1)}>
            Next <ArrowRight />
          </Button>
        ) : (
          <Button onClick={() => setConfirmOpen(true)}>Finish</Button>
        )}
      </Dock>

      {/* Mobile palette */}
      <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <SheetContent title="All questions" className="p-5">
          <p className="mb-4 text-[0.9375rem] font-semibold">All questions</p>
          <div className="overflow-y-auto pb-6">
            <Palette sections={sections} answers={answers} current={index} onJump={(i) => { setIndex(i); setPaletteOpen(false); }} />
          </div>
        </SheetContent>
      </Dialog>

      <SubmitDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        answered={answered}
        total={items.length}
        flagged={flagged}
        seconds={remaining}
        onSubmit={submit}
        submitting={submitting}
      />

      <RaynucPanel
        context={{ questionId: item.question.id, attemptId: attempt.id, number: index + 1, label: item.question.subject?.name || "", selected: a.selected, answered: false, wrong: false }}
        locked
        open={panelOpen}
        onOpenChange={setPanelOpen}
        launcherClassName="bottom-24 sm:bottom-6"
      />
    </div>
  );
}
