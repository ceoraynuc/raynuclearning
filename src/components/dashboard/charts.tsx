"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { History, SubjectStat, TopicStat } from "@/lib/api/types";
import { cn, formatDate } from "@/lib/utils";

const axis = { stroke: "var(--fg-subtle)", fontSize: 11, tickLine: false, axisLine: false } as const;
const tooltipStyle = {
  contentStyle: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    fontSize: 12,
    color: "var(--fg)",
    boxShadow: "var(--shadow)",
  },
  labelStyle: { color: "var(--fg-muted)", marginBottom: 2 },
  cursor: { fill: "var(--surface-2)", stroke: "var(--border-strong)" },
};

const short = (d: string) => formatDate(d, { day: "numeric", month: "short" });

export function ScoreHistoryChart({ exams, height = 224 }: { exams: History["exams"]; height?: number }) {
  const data = [...exams]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({ label: short(e.date), percent: Math.max(0, Math.round(e.percent * 10) / 10), title: e.title }));
  return (
    <div className="w-full" style={{ height }} role="img" aria-label={`Score history across ${data.length} tests`}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="score-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={16} />
          <YAxis domain={[0, 100]} ticks={[0, 50, 100]} unit="%" {...axis} />
          <Tooltip
            {...tooltipStyle}
            formatter={(v) => [`${v}%`, "Score"]}
            labelFormatter={(l, p) => (p?.[0]?.payload?.title ? `${p[0].payload.title}, ${l}` : String(l))}
          />
          <Area
            type="monotone"
            dataKey="percent"
            stroke="var(--chart-1)"
            strokeWidth={2.25}
            fill="url(#score-fill)"
            dot={{ r: 3.5, fill: "var(--surface)", stroke: "var(--chart-1)", strokeWidth: 2 }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DailyAccuracyChart({ daily, height = 224 }: { daily: History["daily"]; height?: number }) {
  const data = daily.slice(-14).map((d) => ({ label: short(d.date), accuracy: Math.round(d.accuracy), answered: d.answered }));
  return (
    <div className="w-full" style={{ height }} role="img" aria-label="Daily practice accuracy">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={12} />
          <YAxis domain={[0, 100]} ticks={[0, 50, 100]} unit="%" {...axis} />
          <Tooltip {...tooltipStyle} formatter={(v, _n, p) => [`${v}% of ${p.payload.answered} answered`, "Accuracy"]} />
          <Bar dataKey="accuracy" radius={[6, 6, 2, 2]} maxBarSize={26}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.accuracy >= 60 ? "var(--chart-1)" : "var(--chart-2)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function QuestionsPerDayChart({ daily, height = 200 }: { daily: History["daily"]; height?: number }) {
  const data = daily.slice(-21).map((d) => ({ label: short(d.date), answered: d.answered, correct: d.correct }));
  return (
    <div className="w-full" style={{ height }} role="img" aria-label="Questions answered per day">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={12} />
          <YAxis allowDecimals={false} {...axis} />
          <Tooltip {...tooltipStyle} formatter={(v, n) => [v, n === "correct" ? "Correct" : "Answered"]} />
          <Bar dataKey="answered" fill="var(--chart-2)" radius={[6, 6, 2, 2]} maxBarSize={22} />
          <Bar dataKey="correct" fill="var(--chart-1)" radius={[6, 6, 2, 2]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AvgTimeChart({ daily, height = 200 }: { daily: History["daily"]; height?: number }) {
  const data = daily.slice(-21).map((d) => ({ label: short(d.date), seconds: Math.round(d.avg_time_seconds) }));
  return (
    <div className="w-full" style={{ height }} role="img" aria-label="Average time per question by day">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={12} />
          <YAxis unit="s" allowDecimals={false} {...axis} />
          <Tooltip {...tooltipStyle} formatter={(v) => [`${v}s`, "Avg per question"]} />
          <Area type="monotone" dataKey="seconds" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-1)" fillOpacity={0.08} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Accuracy per subject as labelled horizontal bars. */
export function SubjectBars({ subjects, className }: { subjects: SubjectStat[]; className?: string }) {
  return (
    <ul className={cn("space-y-4", className)}>
      {subjects.map((s) => (
        <li key={s.subject.id}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">{s.subject.name}</span>
            <span className="tabular-nums text-muted">
              <span className="font-semibold text-fg">{Math.round(s.accuracy)}%</span>
              <span className="ml-2 text-subtle">{s.attempted} answered</span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-3">
            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, s.accuracy)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Mastery bands for the topics a student has touched. */
export function MasteryDistribution({ topics }: { topics: TopicStat[] }) {
  const bands = [
    { label: "Needs work", min: 0, max: 40, cls: "bg-danger" },
    { label: "Building", min: 40, max: 70, cls: "bg-warn" },
    { label: "Strong", min: 70, max: 101, cls: "bg-success" },
  ].map((b) => ({ ...b, count: topics.filter((t) => t.mastery >= b.min && t.mastery < b.max).length }));
  const total = Math.max(1, topics.length);
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-surface-3" role="img" aria-label={bands.map((b) => `${b.label}: ${b.count}`).join(", ")}>
        {bands.map((b) => (b.count ? <div key={b.label} className={b.cls} style={{ width: `${(b.count / total) * 100}%` }} /> : null))}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3">
        {bands.map((b) => (
          <div key={b.label}>
            <dt className="flex items-center gap-1.5 text-[0.75rem] text-muted"><span className={cn("size-2 rounded-full", b.cls)} /> {b.label}</dt>
            <dd className="display mt-1 text-2xl font-bold tabular-nums">{b.count}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
