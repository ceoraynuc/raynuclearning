"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Bell } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import { BLOCK_COLORS, BLOCK_TYPES, type BlockColor, type BlockRepeat, type BlockType, type PlannerOccurrence } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/input";
import { colorClass, fmtTime, overlaps, plannerKey, typeMeta, useOccurrences, WEEK_ORDER, WEEKDAYS } from "./lib";

export type BlockDraft = { date: string; start: string; end: string; type?: BlockType; title?: string; subjectId?: number | null; topicId?: number | null };

const REMINDERS = [
  { v: "", label: "No reminder" },
  { v: "0", label: "At the start" },
  { v: "5", label: "5 min before" },
  { v: "10", label: "10 min before" },
  { v: "15", label: "15 min before" },
  { v: "30", label: "30 min before" },
];

export function notificationState(): "unsupported" | NotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export function BlockFormDialog({
  open, onOpenChange, block, draft,
}: { open: boolean; onOpenChange: (o: boolean) => void; block?: PlannerOccurrence | null; draft?: BlockDraft | null }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={block ? "Edit block" : "New time block"}
        description={block?.repeat && block.repeat !== "none" ? "Changes apply to every day this block repeats." : "Plan a slice of your day."}
        className="max-h-[92dvh] max-w-xl overflow-y-auto"
      >
        {open && <BlockForm key={block ? `b${block.id}` : `d${draft?.date}${draft?.start}`} block={block ?? null} draft={draft ?? null} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function BlockForm({ block, draft, onDone }: { block: PlannerOccurrence | null; draft: BlockDraft | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(block?.title ?? draft?.title ?? "");
  const [type, setType] = useState<BlockType>(block?.type ?? draft?.type ?? "study");
  const [date, setDate] = useState(block?.start_date && block.repeat !== "none" ? block.start_date : block?.date ?? draft?.date ?? "");
  const [start, setStart] = useState(block?.start_time ?? draft?.start ?? "16:00");
  const [end, setEnd] = useState(block?.end_time ?? draft?.end ?? "17:00");
  const [subjectId, setSubjectId] = useState<number | null>(block?.subject?.id ?? draft?.subjectId ?? null);
  const [topicId, setTopicId] = useState<number | null>(block?.topic?.id ?? draft?.topicId ?? null);
  const [description, setDescription] = useState(block?.description ?? "");
  const [color, setColor] = useState<BlockColor | null>(block?.color ?? null);
  const [repeat, setRepeat] = useState<BlockRepeat>(block?.repeat ?? "none");
  const [days, setDays] = useState<number[]>(block?.repeat_days ?? []);
  const [until, setUntil] = useState(block?.repeat_until ?? "");
  const [reminder, setReminder] = useState(block?.reminder_minutes != null ? String(block.reminder_minutes) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [perm, setPerm] = useState(notificationState);

  const subjects = useQuery({ queryKey: ["subjects"], queryFn: api.subjects, staleTime: 10 * 60_000 });
  const subject = subjects.data?.find((s) => s.id === subjectId);
  const sameDay = useOccurrences(date || "2000-01-01", date || "2000-01-01");
  const clash = date && start < end ? overlaps(sameDay.data ?? [], start, end, block?.id) : [];
  const effectiveColor = color ?? typeMeta[type].color;

  const save = useMutation({
    mutationFn: () => {
      const body = {
        title: title.trim(), type, start_date: date, start_time: start, end_time: end,
        subject_id: subjectId, topic_id: topicId, description: description.trim() || null, color,
        repeat, repeat_days: repeat === "custom" ? days : [], repeat_until: repeat !== "none" && until ? until : null,
        reminder_minutes: reminder === "" ? null : Number(reminder),
      };
      return block ? api.updateBlock(block.id, body) : api.createBlock(body);
    },
    onSuccess: () => {
      toast.success(block ? "Block updated" : "Block added to your day");
      void qc.invalidateQueries({ queryKey: plannerKey });
      onDone();
    },
    onError: (e) => {
      if (e instanceof ApiError && Object.keys(e.fields).length) {
        setErrors(Object.fromEntries(Object.entries(e.fields).map(([k, v]) => [k, v[0]])));
      } else toast.error(e instanceof ApiError ? e.message : "Couldn't save. Please try again.");
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (!title.trim()) f.title = "Give the block a title.";
    if (!date) f.start_date = "Pick a date.";
    if (!start) f.start_time = "Pick a start time.";
    if (!end) f.end_time = "Pick an end time.";
    else if (end <= start) f.end_time = "The end time must be after the start time.";
    if (repeat === "custom" && days.length === 0) f.repeat_days = "Pick at least one day.";
    setErrors(f);
    if (Object.keys(f).length === 0) save.mutate();
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field label="Title" htmlFor="b-title" error={errors.title}>
        <Input id="b-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Physics practice" maxLength={120} autoFocus aria-invalid={!!errors.title} />
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Type</legend>
        <div className="flex flex-wrap gap-2">
          {BLOCK_TYPES.map((t) => {
            const M = typeMeta[t];
            const on = t === type;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setType(t)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[0.8125rem] font-semibold transition",
                  on ? cn(colorClass[M.color].chip, "border-transparent ring-2 ring-current/30") : "border-line bg-surface text-muted hover:text-fg",
                )}
              >
                <M.icon className="size-4" /> {M.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={repeat !== "none" ? "Starts on" : "Date"} htmlFor="b-date" error={errors.start_date} className="col-span-2 sm:col-span-1">
          <Input id="b-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={!!errors.start_date} />
        </Field>
        <Field label="Start" htmlFor="b-start" error={errors.start_time}>
          <Input id="b-start" type="time" step={300} value={start} onChange={(e) => setStart(e.target.value)} aria-invalid={!!errors.start_time} />
        </Field>
        <Field label="End" htmlFor="b-end" error={errors.end_time}>
          <Input id="b-end" type="time" step={300} value={end} onChange={(e) => setEnd(e.target.value)} aria-invalid={!!errors.end_time} />
        </Field>
      </div>

      {clash.length > 0 && (
        <p role="status" className="flex items-start gap-2 rounded-xl bg-warn-bg px-3 py-2.5 text-[0.8125rem] text-warn">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>
            Overlaps with {clash.map((c) => `"${c.title}" (${fmtTime(c.start_time)}–${fmtTime(c.end_time)})`).join(", ")}. You can still save it.
          </span>
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Subject (optional)" htmlFor="b-subject" error={errors.subject_id}>
          <NativeSelect
            id="b-subject"
            value={subjectId ?? ""}
            onChange={(e) => {
              setSubjectId(e.target.value ? Number(e.target.value) : null);
              setTopicId(null);
            }}
          >
            <option value="">No subject</option>
            {subjects.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </NativeSelect>
        </Field>
        <Field label="Topic (optional)" htmlFor="b-topic" error={errors.topic_id}>
          <NativeSelect id="b-topic" value={topicId ?? ""} disabled={!subject} onChange={(e) => setTopicId(e.target.value ? Number(e.target.value) : null)}>
            <option value="">{subject ? "Any topic" : "Pick a subject first"}</option>
            {subject?.topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </NativeSelect>
        </Field>
      </div>

      <Field label="Notes (optional)" htmlFor="b-desc" error={errors.description}>
        <Textarea id="b-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What exactly will you do? e.g. 20 MCQs on projectile motion" className="min-h-20" maxLength={2000} />
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Colour</legend>
        <div className="flex flex-wrap items-center gap-2">
          {BLOCK_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`${c}${c === typeMeta[type].color && !color ? " (type default)" : ""}`}
              aria-pressed={effectiveColor === c}
              onClick={() => setColor(c === typeMeta[type].color ? null : c)}
              className={cn("size-8 rounded-full ring-offset-2 ring-offset-surface transition", colorClass[c].dot, effectiveColor === c ? "ring-2 ring-fg" : "hover:scale-110")}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-medium">Repeat</legend>
        <div className="flex flex-wrap gap-2">
          {([["none", "Just once"], ["daily", "Every day"], ["weekdays", "Weekdays"], ["custom", "Choose days"]] as const).map(([v, l]) => (
            <button
              key={v}
              type="button"
              aria-pressed={repeat === v}
              onClick={() => setRepeat(v)}
              className={cn("h-9 rounded-full border px-3.5 text-[0.8125rem] font-semibold transition", repeat === v ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-muted hover:text-fg")}
            >
              {l}
            </button>
          ))}
        </div>
        {repeat === "custom" && (
          <div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Days">
              {WEEK_ORDER.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={days.includes(d)}
                  onClick={() => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))}
                  className={cn("size-10 rounded-full text-[0.75rem] font-bold transition", days.includes(d) ? "bg-brand text-brand-fg" : "bg-surface-2 text-muted hover:text-fg")}
                >
                  {WEEKDAYS[d].slice(0, 2)}
                </button>
              ))}
            </div>
            {errors.repeat_days && <p className="mt-1.5 text-xs text-danger" role="alert">{errors.repeat_days}</p>}
          </div>
        )}
        {repeat !== "none" && (
          <Field label="Until (optional)" htmlFor="b-until" error={errors.repeat_until} className="max-w-[220px]">
            <Input id="b-until" type="date" value={until} min={date} onChange={(e) => setUntil(e.target.value)} />
          </Field>
        )}
      </fieldset>

      <div>
        <Field label="Reminder" htmlFor="b-rem" className="max-w-[220px]">
          <NativeSelect id="b-rem" value={reminder} onChange={(e) => setReminder(e.target.value)}>
            {REMINDERS.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}
          </NativeSelect>
        </Field>
        {reminder !== "" && (
          <p className="mt-2 flex flex-wrap items-center gap-2 text-[0.8125rem] text-muted">
            <Bell className="size-4" />
            {perm === "granted"
              ? "You'll get a browser notification while Raynuc is open in a tab."
              : perm === "default"
                ? <>We&apos;ll remind you inside Raynuc. <button type="button" className="font-semibold text-brand underline-offset-4 hover:underline" onClick={async () => setPerm(await Notification.requestPermission())}>Allow browser notifications</button></>
                : "Browser notifications are off, so the reminder shows inside Raynuc while it's open."}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={save.isPending}>{block ? "Save changes" : "Add block"}</Button>
      </div>
    </form>
  );
}
