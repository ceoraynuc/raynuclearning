import type { PatternSection } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/** Per-section question counts as proportional bars, scaled for shorter papers. */
export function SectionBars({ sections, questions, className, dense }: { sections: PatternSection[]; questions: number; className?: string; dense?: boolean }) {
  const total = sections.reduce((s, x) => s + x.mcq_count, 0);
  if (!total) return null;
  const scale = questions / total;
  const max = Math.max(...sections.map((s) => s.mcq_count));
  return (
    <ul className={cn(dense ? "space-y-2" : "space-y-2.5", className)}>
      {sections.map((s) => (
        <li key={s.id} className="grid grid-cols-[minmax(0,9.5rem)_1fr_2.25rem] items-center gap-3 text-[0.8125rem]">
          <span className="truncate text-muted">{s.name}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-surface-3">
            <span className="block h-full rounded-full bg-brand" style={{ width: `${(s.mcq_count / max) * 100}%` }} />
          </span>
          <span className="text-right font-semibold tabular-nums">{Math.round(s.mcq_count * scale)}</span>
        </li>
      ))}
    </ul>
  );
}
