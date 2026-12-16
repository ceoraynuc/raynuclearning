"use client";

import { Check, CloudOff, Loader2, X } from "lucide-react";
import Link from "next/link";
import { RaynucMark } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn, formatDuration } from "@/lib/utils";

export type SaveState = "idle" | "saving" | "saved" | "offline" | "local";
export type PaletteAnswer = { selected: string | null; flagged: boolean };
export type PaletteSection = { name: string; start: number; end: number };

/** Countdown in display type. Turns red in the last five minutes. */
export function Timer({ seconds, className }: { seconds: number | null; className?: string }) {
  if (seconds === null) return null;
  const low = seconds < 300;
  return (
    <div
      role="timer"
      aria-label={`Time remaining ${formatDuration(seconds)}`}
      className={cn(
        "display flex h-10 items-center rounded-xl px-3.5 text-[1.375rem] font-bold tabular-nums tracking-[-0.02em]",
        low ? "bg-danger-bg text-danger" : "bg-surface-2 text-fg",
        className,
      )}
    >
      {formatDuration(seconds)}
    </div>
  );
}

export function SaveIndicator({ state }: { state: SaveState }) {
  return (
    <div className="hidden min-w-20 items-center justify-end gap-1.5 text-[0.75rem] text-muted md:flex" aria-live="polite">
      {state === "saving" && <><Loader2 className="size-3.5 animate-spin" /> Saving</>}
      {state === "saved" && <><Check className="size-3.5 text-success" /> Saved</>}
      {state === "local" && <><Check className="size-3.5 text-success" /> Kept on this device</>}
      {state === "offline" && <span className="flex items-center gap-1.5 text-warn"><CloudOff className="size-3.5" /> Offline, retrying</span>}
    </div>
  );
}

/** The quiet top bar of a focus runner. */
export function FocusTopBar({
  title, kind, progress, seconds, save, onSubmit, exitHref, children,
}: {
  title: string;
  kind: string;
  progress: string;
  seconds: number | null;
  save: SaveState;
  onSubmit: () => void;
  exitHref?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-2xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-3 sm:gap-4 sm:px-6">
        {exitHref ? (
          <Link href={exitHref} aria-label="Leave" className="grid size-9 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg"><X className="size-5" /></Link>
        ) : (
          <RaynucMark className="size-7" />
        )}
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.9375rem] font-semibold tracking-[-0.01em]">{title}</p>
          <p className="truncate text-[0.75rem] text-muted">
            <span>{kind}</span>
            <span className="ml-2 text-subtle">{progress}</span>
          </p>
        </div>
        <SaveIndicator state={save} />
        <Timer seconds={seconds} />
        <Button onClick={onSubmit} className="max-sm:px-3">Submit</Button>
      </div>
      {children}
    </header>
  );
}

/** Section switcher under the top bar. */
export function SectionBar({
  sections, answers, current, onJump,
}: { sections: PaletteSection[]; answers: PaletteAnswer[]; current?: PaletteSection; onJump: (i: number) => void }) {
  if (sections.length < 2) return null;
  return (
    <nav aria-label="Sections" className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 pb-2.5 sm:px-6">
      {sections.map((s) => {
        const active = s === current;
        const done = answers.slice(s.start, s.end).filter((x) => x.selected).length;
        return (
          <button
            key={s.name}
            onClick={() => onJump(s.start)}
            aria-current={active ? "true" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-[10px] px-3 py-1.5 text-[0.8125rem] font-medium transition",
              active ? "bg-ink text-ink-fg" : "text-muted hover:bg-surface-2 hover:text-fg",
            )}
          >
            {s.name}
            <span className={cn("tabular-nums text-[0.75rem]", active ? "opacity-70" : "text-subtle")}>{done}/{s.end - s.start}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Palette({
  sections, answers, current, onJump,
}: { sections: PaletteSection[]; answers: PaletteAnswer[]; current: number; onJump: (i: number) => void }) {
  return (
    <div className="space-y-6">
      {sections.map((s) => (
        <div key={s.name}>
          {sections.length > 1 && (
            <p className="mb-2.5 flex items-center justify-between text-[0.8125rem] font-medium">
              <span className="truncate">{s.name}</span>
              <span className="tabular-nums text-subtle">{answers.slice(s.start, s.end).filter((a) => a.selected).length} of {s.end - s.start}</span>
            </p>
          )}
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-8">
            {Array.from({ length: s.end - s.start }).map((_, k) => {
              const i = s.start + k;
              const a = answers[i];
              return (
                <button
                  key={i}
                  onClick={() => onJump(i)}
                  aria-label={`Question ${i + 1}${a.selected ? ", answered" : ", not answered"}${a.flagged ? ", marked for review" : ""}`}
                  aria-current={i === current ? "step" : undefined}
                  className={cn(
                    "relative aspect-square rounded-[9px] text-[0.75rem] font-semibold tabular-nums transition",
                    a.selected ? "bg-brand text-brand-fg" : "bg-surface-2 text-muted hover:bg-surface-3 hover:text-fg",
                    i === current && "ring-2 ring-fg ring-offset-2 ring-offset-surface",
                  )}
                >
                  {i + 1}
                  {a.flagged && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-warn ring-2 ring-surface" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-4 text-[0.75rem] text-muted">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-[4px] bg-brand" /> Answered</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-[4px] bg-surface-3" /> Not answered</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-warn" /> For review</span>
      </div>
    </div>
  );
}

/** Floating navigation dock at the bottom of a focus runner. */
export function Dock({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-6">
      <div className={cn("pointer-events-auto mx-auto flex max-w-[760px] items-center justify-between gap-2 rounded-2xl bg-surface/90 p-2 shadow-lift ring-1 ring-line backdrop-blur-xl", className)}>
        {children}
      </div>
    </div>
  );
}

export function SubmitDialog({
  open, onOpenChange, answered, total, flagged, seconds, onSubmit, submitting, note,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  answered: number;
  total: number;
  flagged: number;
  seconds: number | null;
  onSubmit: () => void;
  submitting: boolean;
  note?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Submit your paper?" description={note ?? "Answers lock when you submit. Your score, the explanations and Raynuc open straight after."}>
        <dl className="grid grid-cols-3 gap-2">
          {([
            ["Answered", answered, "text-fg"],
            ["Left blank", total - answered, total - answered ? "text-warn" : "text-fg"],
            ["For review", flagged, "text-fg"],
          ] as const).map(([l, v, c]) => (
            <div key={l} className="rounded-2xl bg-surface-2 px-3 py-3.5">
              <dt className="text-[0.75rem] text-muted">{l}</dt>
              <dd className={cn("display mt-1 text-[1.75rem] font-bold tabular-nums", c)}>{v}</dd>
            </div>
          ))}
        </dl>
        {seconds !== null && (
          <p className="mt-4 text-sm text-muted">
            You still have <span className="font-semibold text-fg tabular-nums">{formatDuration(seconds)}</span> on the clock.
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button variant="secondary" size="lg" onClick={() => onOpenChange(false)}>Keep working</Button>
          <Button size="lg" onClick={onSubmit} loading={submitting}>Submit paper</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
