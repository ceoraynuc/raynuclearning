"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, Check, Flame, MoreHorizontal, Pause, Pencil, Play, Plus, Sprout, Trash2, Trophy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import { BLOCK_COLORS, type BlockColor, type Habit, type HabitFrequency, type HabitInput } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Dropdown, DropdownContent, DropdownItem, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { colorClass, errMsg, fmtTime, habitsKey, parseYmd, shiftDay, todayYmd, useHabits, WEEK_ORDER, WEEKDAYS } from "./lib";

// ---------------------------------------------------------------- helpers

export function frequencyLabel(h: Pick<Habit, "frequency" | "days" | "times_per_week">) {
  if (h.frequency === "days") return h.days.length === 7 ? "Every day" : WEEK_ORDER.filter((d) => h.days.includes(d)).map((d) => WEEKDAYS[d]).join(", ");
  if (h.frequency === "weekly") return `${h.times_per_week}× a week`;
  return "Every day";
}

export function encouragement(h: Habit) {
  const s = h.stats;
  const unit = s.streak_unit;
  if (h.status === "paused") return "Paused. Resume whenever you're ready.";
  if (s.today_done && s.current_streak >= 7) return `${s.current_streak} ${unit}s in a row. That's a real habit now.`;
  if (s.today_done && s.current_streak > 1) return `${s.current_streak} ${unit}s in a row. Lovely.`;
  if (s.today_done) return "Done for today. Nice start!";
  if (!s.due_today) return h.frequency === "weekly" ? "This week's target is met. Rest is fine." : "Not scheduled today. Enjoy the break.";
  if (s.current_streak > 0) return `Check in today to make it ${s.current_streak + 1}.`;
  if (s.best_streak > 0) return "Fresh start today. Your best was " + s.best_streak + ".";
  return "Small steps count. Check in when it's done.";
}

export function useHabitActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: habitsKey });
  const today = todayYmd();
  const check = useMutation({
    mutationFn: (h: Habit) => api.checkIn(h.id, { date: today, count: 1 }, today),
    onSuccess: (h) => {
      if (h.stats.today_done) toast.success(h.stats.current_streak > 1 ? `${h.name}: ${h.stats.current_streak} ${h.stats.streak_unit}s streak!` : `${h.name}: done for today`);
      void refresh();
    },
    onError: (e) => toast.error(errMsg(e)),
  });
  const undo = useMutation({
    mutationFn: (h: Habit) => api.undoCheckIn(h.id, today, today),
    onSuccess: () => void refresh(),
    onError: (e) => toast.error(errMsg(e)),
  });
  const update = useMutation({
    mutationFn: (v: { id: number; patch: Partial<HabitInput> }) => api.updateHabit(v.id, v.patch, today),
    onSuccess: () => void refresh(),
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.deleteHabit(id),
    onSuccess: () => {
      toast("Habit deleted");
      void refresh();
    },
    onError: (e) => toast.error(errMsg(e)),
  });
  return { check, undo, update, remove };
}

// ---------------------------------------------------------------- check-in button

export function CheckInButton({ habit: h, size = "md" }: { habit: Habit; size?: "md" | "lg" }) {
  const a = useHabitActions();
  const s = h.stats;
  const multi = h.target_count > 1;
  const c = colorClass[h.color ?? "green"];
  const busy = (a.check.isPending && a.check.variables?.id === h.id) || (a.undo.isPending && a.undo.variables?.id === h.id);
  const label = s.today_done
    ? `${h.name}: done today. Tap to undo`
    : multi
      ? `${h.name}: add one (${s.today_count} of ${h.target_count}${h.unit ? " " + h.unit : ""})`
      : `Check in ${h.name}`;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={s.today_done}
      disabled={busy || h.status !== "active"}
      onClick={() => (s.today_done ? a.undo.mutate(h) : a.check.mutate(h))}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full font-bold transition active:scale-90 disabled:opacity-50",
        size === "lg" ? "size-14 text-[0.8125rem]" : "size-11 text-[0.75rem]",
        s.today_done ? cn(c.dot, "text-white shadow-soft") : "bg-surface text-muted ring-2 ring-line-strong hover:ring-brand hover:text-brand",
      )}
    >
      {s.today_done ? <Check className={size === "lg" ? "size-7" : "size-6"} strokeWidth={3} /> : multi ? <span className="tabular-nums">{s.today_count}/{h.target_count}</span> : <Plus className="size-5" strokeWidth={2.5} />}
    </button>
  );
}

// ---------------------------------------------------------------- heatmap

export function HabitHeatmap({ habit: h, weeks = 12 }: { habit: Habit; weeks?: number }) {
  const today = todayYmd();
  const counts = new Map(h.recent.map((r) => [r.date, r.count]));
  const monday = shiftDay(today, -((parseYmd(today).getDay() + 6) % 7));
  const first = shiftDay(monday, -(weeks - 1) * 7);
  const c = colorClass[h.color ?? "green"];
  const cols = Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => shiftDay(first, w * 7 + d)));
  return (
    <div className="flex gap-[3px]" role="img" aria-label={`${h.name}: ${h.stats.total_days} days done, last ${weeks} weeks`}>
      {cols.map((col, i) => (
        <div key={i} className="flex flex-col gap-[3px]">
          {col.map((day) => {
            const n = counts.get(day) ?? 0;
            const full = n >= h.target_count;
            return (
              <span
                key={day}
                title={`${parseYmd(day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}: ${n}`}
                className={cn("size-[11px] rounded-[3px]", day > today ? "bg-transparent" : full ? c.dot : n > 0 ? cn(c.dot, "opacity-40") : "bg-surface-3", day === today && "ring-1 ring-fg/50")}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- list page

export function HabitsPage() {
  const [showAll, setShowAll] = useState(false);
  const q = useHabits(showAll ? "all" : "active");
  const [editing, setEditing] = useState<Habit | "new" | null>(null);
  const list = q.data ?? [];
  const due = list.filter((h) => h.status === "active" && h.stats.due_today);
  const doneToday = due.filter((h) => h.stats.today_done).length;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[1rem] font-bold" aria-live="polite">
          {due.length > 0 ? `${doneToday} of ${due.length} done today${doneToday === due.length ? ". All done, well played!" : ""}` : list.length ? "Nothing due today." : ""}
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShowAll((x) => !x)}>{showAll ? "Hide paused and archived" : "Show paused and archived"}</Button>
          <Button size="sm" onClick={() => setEditing("new")}><Plus /> New habit</Button>
        </div>
      </div>

      {q.isPending ? (
        <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-48" />)}</div>
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title="Start with one small habit"
          description="Things like “Solve 20 MCQs”, “Revise formulas for 15 minutes” or “Sleep by 11”. Check in each day and watch the streak grow."
          action={<Button onClick={() => setEditing("new")}><Plus /> New habit</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((h) => <HabitCard key={h.id} habit={h} onEdit={() => setEditing(h)} />)}
        </div>
      )}
      <HabitFormDialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)} habit={editing === "new" ? null : editing} />
    </div>
  );
}

function HabitCard({ habit: h, onEdit }: { habit: Habit; onEdit: () => void }) {
  const a = useHabitActions();
  const c = colorClass[h.color ?? "green"];
  const s = h.stats;
  return (
    <Card className={cn("p-5", h.status !== "active" && "opacity-70")} data-habit={h.name}>
      <div className="flex items-start gap-4">
        <CheckInButton habit={h} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <h3 className="min-w-0 flex-1 text-[1.0625rem] font-bold leading-snug">{h.name}</h3>
            <Dropdown>
              <DropdownTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label={`More for ${h.name}`}><MoreHorizontal /></Button>
              </DropdownTrigger>
              <DropdownContent align="end" className="w-48">
                <DropdownItem onSelect={onEdit}><Pencil /> Edit</DropdownItem>
                {h.status === "active" && <DropdownItem onSelect={() => a.update.mutate({ id: h.id, patch: { status: "paused" } })}><Pause /> Pause</DropdownItem>}
                {h.status !== "active" && <DropdownItem onSelect={() => a.update.mutate({ id: h.id, patch: { status: "active" } })}>{h.status === "archived" ? <ArchiveRestore /> : <Play />} {h.status === "archived" ? "Unarchive" : "Resume"}</DropdownItem>}
                {h.status !== "archived" && <DropdownItem onSelect={() => a.update.mutate({ id: h.id, patch: { status: "archived" } })}><Archive /> Archive</DropdownItem>}
                <DropdownSeparator />
                <DropdownItem className="text-danger" onSelect={() => { if (window.confirm(`Delete "${h.name}" and its check-ins?`)) a.remove.mutate(h.id); }}><Trash2 /> Delete</DropdownItem>
              </DropdownContent>
            </Dropdown>
          </div>
          <p className="mt-0.5 text-[0.8125rem] text-muted">
            {frequencyLabel(h)}
            {h.target_count > 1 ? `, ${h.target_count}${h.unit ? " " + h.unit : ""} a day` : ""}
            {h.time_of_day ? `, around ${fmtTime(h.time_of_day)}` : ""}
            {h.status !== "active" ? ` (${h.status})` : ""}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.875rem] font-bold", s.current_streak > 0 ? c.chip : "bg-surface-2 text-muted")} data-streak={s.current_streak}>
          <Flame className="size-4" /> {s.current_streak} {s.streak_unit}{s.current_streak === 1 ? "" : "s"}
        </div>
        <div className="flex items-center gap-1.5 text-[0.8125rem] text-muted"><Trophy className="size-4" /> Best {s.best_streak}</div>
        {h.frequency === "weekly" && <div className="text-[0.8125rem] text-muted">{s.week_done}/{h.times_per_week} this week</div>}
      </div>
      <p className="mt-3 text-[0.875rem]">{encouragement(h)}</p>
      <div className="mt-4 overflow-x-auto no-scrollbar">
        <HabitHeatmap habit={h} />
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------- form

export function HabitFormDialog({ open, onOpenChange, habit }: { open: boolean; onOpenChange: (o: boolean) => void; habit: Habit | null }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={habit ? "Edit habit" : "New habit"} description="Keep it small enough to do on a busy day." className="max-h-[92dvh] overflow-y-auto">
        {open && <HabitForm key={habit?.id ?? "new"} habit={habit} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

export const HABIT_IDEAS = ["Solve 20 MCQs", "Revise formulas for 15 min", "Read one chapter", "Sleep by 11 PM", "No phone while studying"];

export function HabitForm({ habit, onDone, compact }: { habit: Habit | null; onDone: (h?: Habit) => void; compact?: boolean }) {
  const qc = useQueryClient();
  const [name, setName] = useState(habit?.name ?? "");
  const [frequency, setFrequency] = useState<HabitFrequency>(habit?.frequency ?? "daily");
  const [days, setDays] = useState<number[]>(habit?.days.length ? habit.days : [1, 2, 3, 4, 5]);
  const [perWeek, setPerWeek] = useState(habit?.times_per_week ?? 3);
  const [target, setTarget] = useState(habit?.target_count ?? 1);
  const [unit, setUnit] = useState(habit?.unit ?? "");
  const [time, setTime] = useState(habit?.time_of_day ?? "");
  const [color, setColor] = useState<BlockColor>(habit?.color ?? "green");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = useMutation({
    mutationFn: () => {
      const body: HabitInput = {
        name: name.trim(), frequency, days: frequency === "days" ? days : [], times_per_week: frequency === "weekly" ? perWeek : null,
        target_count: Math.max(1, target || 1), unit: unit.trim() || null, time_of_day: time || null, color,
      };
      return habit ? api.updateHabit(habit.id, body, todayYmd()) : api.createHabit(body, todayYmd());
    },
    onSuccess: (h) => {
      toast.success(habit ? "Habit updated" : `"${h.name}" added. You've got this.`);
      void qc.invalidateQueries({ queryKey: habitsKey });
      onDone(h);
    },
    onError: (e) => {
      if (e instanceof ApiError && Object.keys(e.fields).length) setErrors(Object.fromEntries(Object.entries(e.fields).map(([k, v]) => [k, v[0]])));
      else toast.error(errMsg(e));
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (!name.trim()) f.name = "Give the habit a name.";
    if (frequency === "days" && days.length === 0) f.days = "Pick at least one day.";
    setErrors(f);
    if (!Object.keys(f).length) save.mutate();
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field label="Habit" htmlFor="h-name" error={errors.name}>
        <Input id="h-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Solve 20 MCQs" maxLength={80} autoFocus={!compact} aria-invalid={!!errors.name} />
      </Field>
      {!habit && !name && (
        <div className="-mt-2 flex flex-wrap gap-1.5">
          {HABIT_IDEAS.map((i) => (
            <button key={i} type="button" onClick={() => setName(i)} className="rounded-full bg-surface-2 px-3 py-1 text-[0.7812rem] font-medium text-muted hover:text-fg">{i}</button>
          ))}
        </div>
      )}
      <fieldset>
        <legend className="mb-2 text-sm font-medium">How often</legend>
        <div className="flex flex-wrap gap-2">
          {([["daily", "Every day"], ["days", "Chosen days"], ["weekly", "Times a week"]] as const).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={frequency === v} onClick={() => setFrequency(v)} className={cn("h-9 rounded-full border px-3.5 text-[0.8125rem] font-semibold transition", frequency === v ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-muted hover:text-fg")}>{l}</button>
          ))}
        </div>
        {frequency === "days" && (
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Days">
            {WEEK_ORDER.map((d) => (
              <button key={d} type="button" aria-pressed={days.includes(d)} onClick={() => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))} className={cn("size-10 rounded-full text-[0.75rem] font-bold transition", days.includes(d) ? "bg-brand text-brand-fg" : "bg-surface-2 text-muted hover:text-fg")}>{WEEKDAYS[d].slice(0, 2)}</button>
            ))}
            {errors.days && <p className="w-full text-xs text-danger" role="alert">{errors.days}</p>}
          </div>
        )}
        {frequency === "weekly" && (
          <div className="mt-3 max-w-[200px]">
            <NativeSelect aria-label="Times per week" value={perWeek} onChange={(e) => setPerWeek(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n}× a week</option>)}
            </NativeSelect>
          </div>
        )}
      </fieldset>
      {!compact && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Daily target" htmlFor="h-target" hint="1 = just check in">
            <Input id="h-target" type="number" min={1} max={10000} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
          </Field>
          <Field label="Unit (optional)" htmlFor="h-unit">
            <Input id="h-unit" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. MCQs" maxLength={30} />
          </Field>
          <Field label="Time (optional)" htmlFor="h-time" className="col-span-2 sm:col-span-1">
            <Input id="h-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
        </div>
      )}
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Colour</legend>
        <div className="flex flex-wrap gap-2">
          {BLOCK_COLORS.map((c) => (
            <button key={c} type="button" aria-label={c} aria-pressed={color === c} onClick={() => setColor(c)} className={cn("size-8 rounded-full ring-offset-2 ring-offset-surface", colorClass[c].dot, color === c ? "ring-2 ring-fg" : "hover:scale-110")} />
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {!compact && <Button type="button" variant="ghost" onClick={() => onDone()}>Cancel</Button>}
        <Button type="submit" loading={save.isPending}>{habit ? "Save habit" : "Add habit"}</Button>
      </div>
    </form>
  );
}
