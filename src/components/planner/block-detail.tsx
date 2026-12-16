"use client";

import {
  ArrowDown, ArrowUp, CalendarMinus, CalendarPlus, Check, Copy, Minus, Pencil, Play, Plus, Repeat, SkipForward, Trash2, Undo2,
} from "lucide-react";
import { useState } from "react";
import type { PlannerOccurrence } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  blockColor, canPractise, colorClass, dayLabel, fmtHours, fmtTime, fromMin, shiftDay, toMin, typeMeta, usePlannerActions,
  useStartBlockPractice, WEEKDAYS,
} from "./lib";

export function repeatLabel(b: PlannerOccurrence) {
  if (b.repeat === "daily") return "Every day";
  if (b.repeat === "weekdays") return "Weekdays (Mon–Fri)";
  if (b.repeat === "custom") return `Every ${b.repeat_days.map((d) => WEEKDAYS[d]).join(", ")}`;
  return null;
}

export function BlockDetailDialog({
  block, onClose, onEdit,
}: { block: PlannerOccurrence | null; onClose: () => void; onEdit: (b: PlannerOccurrence) => void }) {
  return (
    <Dialog open={!!block} onOpenChange={(o) => !o && onClose()}>
      {block && (
        <DialogContent title={block.title} description={`${dayLabel(block.date)}, ${fmtTime(block.start_time)} – ${fmtTime(block.end_time)}`} className="max-h-[92dvh] overflow-y-auto">
          <Detail key={`${block.id}-${block.date}`} block={block} onClose={onClose} onEdit={onEdit} />
        </DialogContent>
      )}
    </Dialog>
  );
}

function Detail({ block: b, onClose, onEdit }: { block: PlannerOccurrence; onClose: () => void; onEdit: (b: PlannerOccurrence) => void }) {
  const a = usePlannerActions();
  const practice = useStartBlockPractice();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const M = typeMeta[b.type];
  const c = colorClass[blockColor(b)];
  const rep = repeatLabel(b);
  const len = toMin(b.end_time) - toMin(b.start_time);

  const shift = (mins: number) => {
    const s = toMin(b.start_time) + mins;
    const e = toMin(b.end_time) + mins;
    if (s < 0 || e > 24 * 60 - 1) return;
    a.update.mutate({ id: b.id, patch: { start_time: fromMin(s), end_time: fromMin(e) } }, { onSuccess: onClose });
  };
  const resize = (mins: number) => {
    const e = toMin(b.end_time) + mins;
    if (e - toMin(b.start_time) < 5 || e > 24 * 60 - 1) return;
    a.update.mutate({ id: b.id, patch: { end_time: fromMin(e) } }, { onSuccess: onClose });
  };
  const moveDay = (n: number) => a.update.mutate({ id: b.id, patch: { start_date: shiftDay(b.date, n) } }, { onSuccess: onClose });
  const setStatus = (status: "planned" | "done" | "skipped") => a.status.mutate({ id: b.id, date: b.date, status }, { onSuccess: onClose });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-[0.8125rem]">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold", c.chip)}><M.icon className="size-3.5" /> {M.label}</span>
        <span className="rounded-full bg-surface-2 px-2.5 py-1 font-medium text-muted">{fmtHours(len)}</span>
        {b.subject && <span className="rounded-full bg-surface-2 px-2.5 py-1 font-medium">{b.subject.name}{b.topic ? `: ${b.topic.name}` : ""}</span>}
        {rep && <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 font-medium text-muted"><Repeat className="size-3.5" /> {rep}</span>}
        {b.status !== "planned" && (
          <span className={cn("rounded-full px-2.5 py-1 font-semibold", b.status === "done" ? "bg-success-bg text-success" : "bg-surface-3 text-muted")}>
            {b.status === "done" ? "Done" : "Skipped"}
          </span>
        )}
      </div>
      {b.description && <p className="whitespace-pre-line rounded-2xl bg-surface-2 p-4 text-[0.875rem] leading-relaxed">{b.description}</p>}

      {canPractise(b) && (
        <Button size="lg" className="w-full" loading={practice.busyId === b.id} onClick={() => practice.start(b)}>
          <Play /> Start {b.topic?.name ?? b.subject?.name} practice
        </Button>
      )}

      <div className="grid grid-cols-2 gap-2">
        {b.status !== "done" ? (
          <Button variant="secondary" onClick={() => setStatus("done")} loading={a.status.isPending}><Check className="text-success" /> Mark done</Button>
        ) : (
          <Button variant="secondary" onClick={() => setStatus("planned")}><Undo2 /> Not done</Button>
        )}
        {b.status !== "skipped" ? (
          <Button variant="secondary" onClick={() => setStatus("skipped")}><SkipForward /> Skip today</Button>
        ) : (
          <Button variant="secondary" onClick={() => setStatus("planned")}><Undo2 /> Un-skip</Button>
        )}
      </div>

      <div className="rounded-2xl ring-1 ring-line">
        <p className="px-4 pt-3 text-[0.8125rem] font-semibold text-muted">Move and resize{rep ? " (all repeats)" : ""}</p>
        <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
          <Button variant="ghost" size="sm" onClick={() => shift(-15)} aria-label="15 minutes earlier"><ArrowUp /> 15 min</Button>
          <Button variant="ghost" size="sm" onClick={() => shift(15)} aria-label="15 minutes later"><ArrowDown /> 15 min</Button>
          <Button variant="ghost" size="sm" onClick={() => resize(-15)} aria-label="15 minutes shorter"><Minus /> Shorter</Button>
          <Button variant="ghost" size="sm" onClick={() => resize(15)} aria-label="15 minutes longer"><Plus /> Longer</Button>
          {b.repeat === "none" && (
            <>
              <Button variant="ghost" size="sm" onClick={() => moveDay(-1)}><CalendarMinus /> Day before</Button>
              <Button variant="ghost" size="sm" onClick={() => moveDay(1)}><CalendarPlus /> Next day</Button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => onEdit(b)}><Pencil /> Edit</Button>
        <Button variant="secondary" size="sm" onClick={() => a.duplicate.mutate(b, { onSuccess: onClose })} loading={a.duplicate.isPending}><Copy /> Duplicate</Button>
        {!confirmDelete ? (
          <Button variant="ghost" size="sm" className="text-danger" onClick={() => setConfirmDelete(true)}><Trash2 /> Delete</Button>
        ) : b.repeat !== "none" ? (
          <div className="flex w-full flex-wrap items-center gap-2 rounded-xl bg-danger-bg p-2.5 text-[0.8125rem] text-danger">
            <span className="mr-auto font-medium">Delete this repeating block?</span>
            <Button size="sm" variant="secondary" onClick={() => a.remove.mutate({ id: b.id, date: b.date }, { onSuccess: onClose })}>Only {dayLabel(b.date).toLowerCase()}</Button>
            <Button size="sm" variant="danger" onClick={() => a.remove.mutate({ id: b.id }, { onSuccess: onClose })}>Every day</Button>
          </div>
        ) : (
          <div className="flex w-full items-center gap-2 rounded-xl bg-danger-bg p-2.5 text-[0.8125rem] text-danger">
            <span className="mr-auto font-medium">Delete this block?</span>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>Keep</Button>
            <Button size="sm" variant="danger" onClick={() => a.remove.mutate({ id: b.id }, { onSuccess: onClose })}>Delete</Button>
          </div>
        )}
      </div>
    </div>
  );
}
