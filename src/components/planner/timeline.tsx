"use client";

import { Check, GripHorizontal } from "lucide-react";
import { useRef, useState } from "react";
import type { PlannerOccurrence } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { blockColor, colorClass, fmtTime, fromMin, layoutDay, parseYmd, todayYmd, toMin, typeMeta, useNow, usePlannerActions } from "./lib";

const SNAP = 15;

type Drag = { key: string; mode: "move" | "resize"; y0: number; s0: number; e0: number; delta: number; moved: boolean };

/**
 * Hour grid for one or more days. Blocks sit at their times; overlapping blocks share the width.
 * Desktop (mouse): drag a block to move it, drag its bottom edge to resize. Touch: tap opens the block,
 * where move/resize buttons live. Tapping an empty slot starts a new block there.
 */
export function Timeline({
  days, items, hourPx = 64, onOpen, onCreate, compact = false,
}: {
  days: string[];
  items: PlannerOccurrence[];
  hourPx?: number;
  onOpen: (b: PlannerOccurrence) => void;
  onCreate: (date: string, startMin: number) => void;
  compact?: boolean;
}) {
  const now = useNow();
  const today = todayYmd();
  const actions = usePlannerActions();
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);

  const earliest = Math.min(7 * 60, ...items.map((b) => toMin(b.start_time)));
  const latest = Math.max(22 * 60, ...items.map((b) => toMin(b.end_time)));
  const startH = Math.floor(earliest / 60);
  const endH = Math.min(24, Math.ceil(latest / 60));
  const top = (m: number) => ((m - startH * 60) / 60) * hourPx;
  const height = (endH - startH) * hourPx;
  const hours = Array.from({ length: endH - startH + 1 }, (_, i) => startH + i);

  const begin = (e: React.PointerEvent, b: PlannerOccurrence, mode: Drag["mode"]) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const d: Drag = { key: `${b.id}|${b.date}`, mode, y0: e.clientY, s0: toMin(b.start_time), e0: toMin(b.end_time), delta: 0, moved: false };
    dragRef.current = d;
    setDrag(d);
  };
  const move = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const raw = ((e.clientY - d.y0) / hourPx) * 60;
    let delta = Math.round(raw / SNAP) * SNAP;
    if (d.mode === "move") delta = Math.max(-d.s0, Math.min(24 * 60 - 1 - d.e0, delta));
    else delta = Math.max(SNAP - (d.e0 - d.s0), Math.min(24 * 60 - 1 - d.e0, delta));
    const next = { ...d, delta, moved: d.moved || Math.abs(e.clientY - d.y0) > 4 };
    dragRef.current = next;
    setDrag(next);
  };
  const end = (b: PlannerOccurrence) => {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d) return;
    if (!d.moved) {
      onOpen(b);
      return;
    }
    if (d.delta === 0) return;
    const patch = d.mode === "move" ? { start_time: fromMin(d.s0 + d.delta), end_time: fromMin(d.e0 + d.delta) } : { end_time: fromMin(d.e0 + d.delta) };
    actions.update.mutate({ id: b.id, patch });
  };

  const multi = days.length > 1;

  return (
    <div className="flex select-none">
      {/* hour labels */}
      <div className="relative w-12 shrink-0 sm:w-14" style={{ height }} aria-hidden>
        {hours.slice(0, -1).map((h) => (
          <span key={h} className="absolute right-2 -translate-y-1/2 text-[11px] font-medium tabular-nums text-subtle" style={{ top: top(h * 60) }}>
            {h === 0 ? "12 AM" : h < 12 ? `${h} AM` : h === 12 ? "12 PM" : `${h - 12} PM`}
          </span>
        ))}
      </div>
      <div className={cn("grid min-w-0 flex-1", multi && "divide-x divide-line")} style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
        {days.map((date) => {
          const dayItems = items.filter((b) => b.date === date);
          const laid = layoutDay(dayItems);
          const isToday = date === today;
          return (
            <div
              key={date}
              className={cn("relative", isToday && multi && "bg-brand-soft/30")}
              style={{ height }}
              role="group"
              aria-label={parseYmd(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
            >
              {/* hour + half-hour lines; tap an empty slot to add */}
              {hours.slice(0, -1).map((h) => (
                <button
                  key={h}
                  type="button"
                  className="group absolute inset-x-0 border-t border-line text-left outline-offset-[-2px] hover:bg-surface-2/70"
                  style={{ top: top(h * 60), height: hourPx }}
                  aria-label={`Add a block at ${fmtTime(fromMin(h * 60))}`}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    const half = e.clientY - r.top > r.height / 2 ? 30 : 0;
                    onCreate(date, h * 60 + half);
                  }}
                >
                  <span className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-line/70" />
                  {!compact && <span className="pointer-events-none absolute right-2 top-1 hidden text-[11px] font-semibold text-brand group-hover:inline">+ Add</span>}
                </button>
              ))}

              {laid.map(({ item: b, col, cols }) => {
                const key = `${b.id}|${b.date}`;
                const d = drag?.key === key ? drag : null;
                const s = toMin(b.start_time) + (d?.mode === "move" ? d.delta : 0);
                const e = toMin(b.end_time) + (d ? d.delta : 0);
                const h = Math.max(((e - s) / 60) * hourPx, 22);
                const color = colorClass[blockColor(b)];
                const M = typeMeta[b.type];
                const current = isToday && now >= toMin(b.start_time) && now < toMin(b.end_time) && b.status === "planned";
                const tiny = h < 44;
                return (
                  <div
                    key={key}
                    className={cn(
                      "absolute z-10 overflow-hidden rounded-xl border-l-4 px-2 py-1 text-left shadow-sm transition-[box-shadow,opacity]",
                      color.block,
                      "cursor-pointer hover:shadow-soft",
                      b.status === "done" && "opacity-70",
                      b.status === "skipped" && "opacity-45 [background-image:repeating-linear-gradient(135deg,transparent_0_6px,rgb(0_0_0/0.04)_6px_12px)]",
                      current && "z-20 ring-2 ring-brand ring-offset-1 ring-offset-bg",
                      d && "z-30 shadow-lift",
                    )}
                    style={{ top: top(s) + 1, height: h - 2, left: `calc(${(col / cols) * 100}% + 3px)`, width: `calc(${100 / cols}% - 6px)` }}
                    onPointerDown={(ev) => begin(ev, b, "move")}
                    onPointerMove={move}
                    onPointerUp={() => end(b)}
                    onPointerCancel={() => {
                      dragRef.current = null;
                      setDrag(null);
                    }}
                    onClick={(ev) => {
                      // touch / keyboard path (mouse clicks are handled by pointerup)
                      if ((ev.nativeEvent as PointerEvent).pointerType !== "mouse") onOpen(b);
                    }}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter" || ev.key === " ") {
                        ev.preventDefault();
                        onOpen(b);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${b.title}, ${fmtTime(b.start_time)} to ${fmtTime(b.end_time)}, ${M.label}${b.status !== "planned" ? `, ${b.status}` : ""}${current ? ", happening now" : ""}`}
                    data-block={b.title}
                  >
                    <div className={cn("flex min-w-0 items-start gap-1", tiny ? "items-center" : "")}>
                      {b.status === "done" ? <Check className="mt-0.5 size-3.5 shrink-0" strokeWidth={3} /> : !compact && <M.icon className="mt-0.5 size-3.5 shrink-0 opacity-80" />}
                      <p className={cn("min-w-0 truncate text-[13px] font-bold leading-tight", b.status === "done" && "line-through decoration-2", compact && "text-[12px]")}>{b.title}</p>
                      {current && !compact && <span className="ml-auto shrink-0 rounded-full bg-brand px-1.5 text-[10px] font-bold leading-4 text-brand-fg">Now</span>}
                    </div>
                    {!tiny && (
                      <p className="mt-0.5 truncate text-[11.5px] font-medium opacity-80">
                        {d ? `${fmtTime(fromMin(s))} – ${fmtTime(fromMin(e))}` : `${fmtTime(b.start_time)} – ${fmtTime(b.end_time)}`}
                        {!compact && b.subject ? `, ${b.topic?.name ?? b.subject.name}` : ""}
                      </p>
                    )}
                    {!compact && h > 84 && b.description && <p className="mt-1 line-clamp-2 text-[12px] opacity-75">{b.description}</p>}
                    {/* resize handle (mouse) */}
                    <div
                      className="absolute inset-x-0 bottom-0 hidden h-2 cursor-ns-resize items-center justify-center hover:bg-black/5 [@media(pointer:fine)]:flex"
                      onPointerDown={(ev) => begin(ev, b, "resize")}
                      aria-hidden
                    >
                      <GripHorizontal className="size-3 opacity-40" />
                    </div>
                  </div>
                );
              })}

              {isToday && now >= startH * 60 && now <= endH * 60 && (
                <div className="pointer-events-none absolute inset-x-0 z-40" style={{ top: top(now) }} aria-hidden>
                  <div className="relative h-0.5 bg-danger">
                    <span className="absolute -left-1 -top-[5px] size-3 rounded-full bg-danger" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
