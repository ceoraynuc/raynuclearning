"use client";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { History, SubjectStat } from "@/lib/api/types";
import { formatDate } from "@/lib/utils";

const axis = { stroke: "var(--fg-subtle)", fontSize: 11, tickLine: false, axisLine: false } as const;
const tooltipStyle = {
  contentStyle: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12, color: "var(--fg)" },
  labelStyle: { color: "var(--fg-muted)" },
  cursor: { fill: "var(--surface-2)" },
};

export function ScoreHistoryChart({ exams }: { exams: History["exams"] }) {
  const data = [...exams]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({ label: formatDate(e.date, { day: "numeric", month: "short" }), percent: Math.round(e.percent * 10) / 10, title: e.title }));
  return (
    <div className="h-56 w-full" role="img" aria-label={`Score history across ${data.length} tests`}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="label" {...axis} />
          <YAxis domain={[0, 100]} unit="%" {...axis} />
          <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, "Score"]} labelFormatter={(l, p) => (p?.[0]?.payload?.title ? `${p[0].payload.title} · ${l}` : l)} />
          <Line type="monotone" dataKey="percent" stroke="var(--chart-1)" strokeWidth={2} dot={{ r: 3, fill: "var(--chart-1)" }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DailyAccuracyChart({ daily }: { daily: History["daily"] }) {
  const data = daily.slice(-14).map((d) => ({ label: formatDate(d.date, { day: "numeric", month: "short" }), accuracy: Math.round(d.accuracy), answered: d.answered }));
  return (
    <div className="h-56 w-full" role="img" aria-label="Daily practice accuracy">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="label" {...axis} />
          <YAxis domain={[0, 100]} unit="%" {...axis} />
          <Tooltip {...tooltipStyle} formatter={(v, n, p) => [`${v}% · ${p.payload.answered} answered`, "Accuracy"]} />
          <Bar dataKey="accuracy" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SubjectBars({ subjects }: { subjects: SubjectStat[] }) {
  return (
    <ul className="space-y-3.5">
      {subjects.map((s) => (
        <li key={s.subject.id}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">{s.subject.name}</span>
            <span className="tabular-nums text-muted">
              {Math.round(s.accuracy)}% <span className="text-subtle">· {s.attempted} q</span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-[var(--chart-1)]" style={{ width: `${Math.max(2, s.accuracy)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
