"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen, Coffee, FileCheck2, GraduationCap, Moon, MoreHorizontal, RotateCcw, Target, type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import type { BlockColor, BlockType, PlannerOccurrence } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";

// ---------------------------------------------------------------- dates (the student's local calendar)

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseYmd = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const todayYmd = () => ymd(new Date());
export const shiftDay = (s: string, n: number) => {
  const d = parseYmd(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
};
export const mondayOf = (s: string) => shiftDay(s, -((parseYmd(s).getDay() + 6) % 7));
export const weekdayOf = (s: string) => parseYmd(s).getDay();
export const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
export const fromMin = (m: number) => {
  const c = Math.max(0, Math.min(24 * 60 - 1, Math.round(m)));
  return `${String(Math.floor(c / 60)).padStart(2, "0")}:${String(c % 60).padStart(2, "0")}`;
};
export const nowMin = () => {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
};
/** "4:00 PM" */
export function fmtTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${ap}`;
}
export function fmtHours(minutes: number) {
  if (minutes <= 0) return "0 h";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`;
}
export function dayLabel(s: string, today = todayYmd()) {
  if (s === today) return "Today";
  if (s === shiftDay(today, -1)) return "Yesterday";
  if (s === shiftDay(today, 1)) return "Tomorrow";
  return parseYmd(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
}
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Mon-first order for day pickers. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

// ---------------------------------------------------------------- block types and colours

export const typeMeta: Record<BlockType, { label: string; icon: LucideIcon; color: BlockColor }> = {
  study: { label: "Study", icon: BookOpen, color: "blue" },
  practice: { label: "Practice", icon: Target, color: "green" },
  test: { label: "Test", icon: FileCheck2, color: "purple" },
  revision: { label: "Revision", icon: RotateCcw, color: "teal" },
  break: { label: "Break", icon: Coffee, color: "yellow" },
  class: { label: "Class", icon: GraduationCap, color: "gray" },
  prayer: { label: "Prayer", icon: Moon, color: "orange" },
  other: { label: "Other", icon: MoreHorizontal, color: "pink" },
};

/** Soft fill, strong edge, readable text — defined as tokens in globals.css (--pl-*) so dark mode works. */
export const colorClass: Record<BlockColor, { block: string; dot: string; chip: string }> = {
  blue: { block: "bg-pl-blue-soft text-pl-blue-ink border-pl-blue", dot: "bg-pl-blue", chip: "bg-pl-blue-soft text-pl-blue-ink" },
  green: { block: "bg-pl-green-soft text-pl-green-ink border-pl-green", dot: "bg-pl-green", chip: "bg-pl-green-soft text-pl-green-ink" },
  orange: { block: "bg-pl-orange-soft text-pl-orange-ink border-pl-orange", dot: "bg-pl-orange", chip: "bg-pl-orange-soft text-pl-orange-ink" },
  pink: { block: "bg-pl-pink-soft text-pl-pink-ink border-pl-pink", dot: "bg-pl-pink", chip: "bg-pl-pink-soft text-pl-pink-ink" },
  purple: { block: "bg-pl-purple-soft text-pl-purple-ink border-pl-purple", dot: "bg-pl-purple", chip: "bg-pl-purple-soft text-pl-purple-ink" },
  teal: { block: "bg-pl-teal-soft text-pl-teal-ink border-pl-teal", dot: "bg-pl-teal", chip: "bg-pl-teal-soft text-pl-teal-ink" },
  yellow: { block: "bg-pl-yellow-soft text-pl-yellow-ink border-pl-yellow", dot: "bg-pl-yellow", chip: "bg-pl-yellow-soft text-pl-yellow-ink" },
  gray: { block: "bg-pl-gray-soft text-pl-gray-ink border-pl-gray", dot: "bg-pl-gray", chip: "bg-pl-gray-soft text-pl-gray-ink" },
};
export const blockColor = (b: { color: BlockColor | null; type: BlockType }) => b.color ?? typeMeta[b.type].color;

/** Study-type blocks that can start matching practice. */
export const canPractise = (b: PlannerOccurrence) => ["study", "practice", "revision", "test"].includes(b.type) && !!(b.subject || b.topic);

// ---------------------------------------------------------------- layout

/** Side-by-side columns for overlapping blocks (like a calendar app). */
export function layoutDay<T extends { start_time: string; end_time: string; id: number }>(items: T[]) {
  const sorted = [...items].sort((a, b) => a.start_time.localeCompare(b.start_time) || b.end_time.localeCompare(a.end_time));
  const out: { item: T; col: number; cols: number }[] = [];
  let group: { item: T; col: number }[] = [];
  let groupEnd = -1;
  const flush = () => {
    const cols = Math.max(1, ...group.map((g) => g.col + 1));
    for (const g of group) out.push({ ...g, cols });
    group = [];
  };
  for (const it of sorted) {
    const s = toMin(it.start_time);
    if (s >= groupEnd && group.length) flush();
    const used = new Set(group.filter((g) => toMin(g.item.end_time) > s).map((g) => g.col));
    let col = 0;
    while (used.has(col)) col++;
    group.push({ item: it, col });
    groupEnd = Math.max(groupEnd, toMin(it.end_time));
  }
  if (group.length) flush();
  return out;
}

export function overlaps(list: { id: number; start_time: string; end_time: string; title: string }[], start: string, end: string, ignoreId?: number) {
  return list.filter((b) => b.id !== ignoreId && b.start_time < end && start < b.end_time);
}

// ---------------------------------------------------------------- data hooks

export const plannerKey = ["planner"] as const;
export const habitsKey = ["habits"] as const;

export function useOccurrences(from: string, to: string) {
  const { status } = useAuth();
  return useQuery({
    queryKey: [...plannerKey, "blocks", from, to],
    queryFn: () => api.plannerBlocks(from, to),
    enabled: status === "authenticated",
    staleTime: 15_000,
  });
}
export function usePlannerStats(from: string, to: string) {
  const { status } = useAuth();
  return useQuery({
    queryKey: [...plannerKey, "stats", from, to],
    queryFn: () => api.plannerStats(from, to),
    enabled: status === "authenticated",
    staleTime: 15_000,
  });
}
export function useHabits(which: "active" | "all" = "active") {
  const { status } = useAuth();
  const today = todayYmd();
  return useQuery({
    queryKey: [...habitsKey, which, today],
    queryFn: () => api.habits(today, which),
    enabled: status === "authenticated",
    staleTime: 15_000,
  });
}

export function errMsg(e: unknown) {
  return e instanceof ApiError ? e.message : "Something went wrong. Please try again.";
}

/** Planner mutations with cache invalidation and friendly toasts. */
export function usePlannerActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: plannerKey });
  const status = useMutation({
    mutationFn: (v: { id: number; date: string; status: "planned" | "done" | "skipped" }) => api.setBlockStatus(v.id, v.date, v.status),
    onSuccess: (_r, v) => {
      if (v.status === "done") toast.success("Nice work. Block done!");
      void refresh();
    },
    onError: (e) => toast.error(errMsg(e)),
  });
  const update = useMutation({
    mutationFn: (v: { id: number; patch: Parameters<typeof api.updateBlock>[1] }) => api.updateBlock(v.id, v.patch),
    onSuccess: () => void refresh(),
    onError: (e) => {
      toast.error(errMsg(e));
      void refresh();
    },
  });
  const remove = useMutation({
    mutationFn: (v: { id: number; date?: string }) => api.deleteBlock(v.id, v.date),
    onSuccess: () => {
      toast("Block deleted");
      void refresh();
    },
    onError: (e) => toast.error(errMsg(e)),
  });
  const duplicate = useMutation({
    mutationFn: (b: PlannerOccurrence) => {
      const len = toMin(b.end_time) - toMin(b.start_time);
      const start = Math.min(toMin(b.end_time), 24 * 60 - len - 1);
      return api.createBlock({
        title: b.title, type: b.type, start_date: b.date, start_time: fromMin(start), end_time: fromMin(start + len),
        subject_id: b.subject?.id ?? null, topic_id: b.topic?.id ?? null, description: b.description, color: b.color,
        reminder_minutes: b.reminder_minutes,
      });
    },
    onSuccess: () => {
      toast.success("Duplicated right after the original");
      void refresh();
    },
    onError: (e) => toast.error(errMsg(e)),
  });
  const copy = useMutation({
    mutationFn: (v: { from: string; to: string }) => api.copyDay(v.from, v.to),
    onSuccess: (r) => {
      if (r.copied === 0) toast("Nothing to copy: yesterday had no one-off blocks (repeating blocks are already here).");
      else toast.success(`Copied ${r.copied} block${r.copied === 1 ? "" : "s"} from yesterday`);
      void refresh();
    },
    onError: (e) => toast.error(errMsg(e)),
  });
  return { status, update, remove, duplicate, copy, refresh };
}

/** One tap from a study block into matching practice. */
export function useStartBlockPractice() {
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const start = async (b: PlannerOccurrence) => {
    setBusyId(b.id);
    try {
      const a = await api.startPractice({ subject_id: b.subject?.id, topic_id: b.topic?.id, count: 10 });
      router.push(`/practice/session/${a.id}`);
    } catch (e) {
      toast.error(errMsg(e));
      setBusyId(null);
    }
  };
  return { start, busyId };
}

/** Re-render every 30 s so the "now" line and current block stay true. */
export function useNow() {
  const [n, setN] = useState(() => nowMin());
  useEffect(() => {
    const t = window.setInterval(() => setN(nowMin()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  return n;
}
