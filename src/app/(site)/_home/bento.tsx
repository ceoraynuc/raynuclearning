import Link from "next/link";
import { Calculator, CalendarDays, Check, ChevronRight, Crosshair, Flame, Layers, Sigma, Timer, Trophy, X } from "lucide-react";
import { MathText } from "@/components/ui/math-text";
import type { AggregateFormula, EntryTestDetail, EventItem, Subject } from "@/lib/api/types";
import { cn, nf } from "@/lib/utils";
import { Countdown } from "./countdown";

function Tile({ className, title, text, icon: Icon, href, children, tone = "default" }: {
  className?: string; title: string; text: string; icon: React.ElementType; href: string; children?: React.ReactNode; tone?: "default" | "ink" | "brand";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "press-soft group relative flex w-[84vw] max-w-[360px] shrink-0 snap-center flex-col overflow-hidden rounded-[28px] p-6 transition-shadow sm:p-7 md:w-auto md:max-w-none md:shrink",
        tone === "default" && "bg-surface shadow-sm ring-1 ring-line hover:shadow-soft",
        tone === "ink" && "bg-[#0f1218] text-white ring-1 ring-white/5 dark:bg-surface-2 dark:ring-line",
        tone === "brand" && "bg-panel text-white",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <Icon className={cn("size-[18px]", tone === "default" ? "text-brand" : "text-white/80")} />
        <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{title}</h3>
        <ChevronRight className={cn("ml-auto size-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100", tone === "default" ? "text-muted" : "text-white/70")} />
      </div>
      <p className={cn("mt-1.5 max-w-sm text-[0.875rem] leading-relaxed", tone === "default" ? "text-muted" : "text-white/70")}>{text}</p>
      {children && <div className="mt-6 flex-1">{children}</div>}
    </Link>
  );
}

export function Bento({
  nust, subjects, formula, event,
}: { nust: EntryTestDetail | null; subjects: Subject[] | null; formula: AggregateFormula | null; event: EventItem | null }) {
  const maths = subjects?.find((s) => s.slug === "mathematics") ?? subjects?.[0];
  const topics = (maths?.topics ?? []).filter((t) => t.questions_count > 0).slice(0, 5);
  const sections = nust?.sections ?? [];
  const totalMcq = sections.reduce((a, s) => a + s.mcq_count, 0) || 1;

  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-6 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
      {/* Practice */}
      <Tile className="md:col-span-4" icon={Check} title="Practice with instant feedback" href="/practice"
        text="Pick a test, subject and topic. Every answer is marked on the spot, with a worked explanation underneath.">
        <div className="grid gap-2 sm:max-w-md">
          <p className="text-[0.9375rem] font-medium"><MathText text={"What is $\\frac{d}{dx}\\,x^3$?"} /></p>
          <div className="flex items-center gap-3 rounded-2xl bg-danger-bg px-4 py-2.5 text-[0.875rem] ring-1 ring-danger/40">
            <span className="grid size-6 place-items-center rounded-full bg-danger text-white"><X className="size-3.5" /></span><MathText text="$x^2$" />
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-success-bg px-4 py-2.5 text-[0.875rem] ring-1 ring-success/40">
            <span className="grid size-6 place-items-center rounded-full bg-success text-white"><Check className="size-3.5" /></span><MathText text="$3x^2$" />
          </div>
          <p className="mt-1 text-[0.8125rem] text-muted"><MathText text={"Power rule: bring the 3 down and reduce the power by one, so $3x^{2}$."} /></p>
        </div>
      </Tile>

      {/* Adaptive */}
      <Tile className="md:col-span-2" icon={Crosshair} title="Adaptive tests" href="/adaptive"
        text="Each test leans on the topics you miss most, haven't seen lately, or keep getting wrong when they get harder.">
        <div className="space-y-3">
          {[["Weakest topic", 22], ["Needs review", 48], ["Getting there", 71]].map(([l, w]) => (
            <div key={l as string}>
              <div className="text-[0.75rem] text-muted">{l}</div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-3"><div className="h-full rounded-full bg-brand" style={{ width: `${w}%`, opacity: 0.45 + (w as number) / 140 }} /></div>
            </div>
          ))}
        </div>
      </Tile>

      {/* Grand tests */}
      <Tile className="md:col-span-2" icon={Layers} title="Grand tests" href="/mocks"
        text="Full papers on each university's pattern, with the real sections, timing and marking.">
        {sections.length > 0 && (
          <div>
            <p className="text-[0.75rem] font-medium text-muted">{nust?.short_name}: {nust?.total_mcqs} MCQs, {Math.round((nust?.duration_minutes ?? 0) / 60)} hours</p>
            <div className="mt-2 flex h-3 overflow-hidden rounded-full">
              {sections.map((s, i) => (
                <div key={s.id} className={cn(i === 0 ? "bg-brand" : i === 1 ? "bg-brand/55" : "bg-brand/25")} style={{ width: `${(s.mcq_count / totalMcq) * 100}%` }} />
              ))}
            </div>
            <ul className="mt-3 space-y-1 text-[0.8125rem]">
              {sections.map((s) => <li key={s.id} className="flex justify-between"><span className="text-muted">{s.name}</span><span className="font-semibold tabular-nums">{s.mcq_count}</span></li>)}
            </ul>
          </div>
        )}
      </Tile>

      {/* Timed sprint */}
      <Tile className="md:col-span-2" icon={Timer} title="Timed sprints" href="/sprint"
        text="Thirty questions against the clock, marked when time runs out.">
        <div className="flex items-end justify-between">
          <p className="display text-[3.5rem] font-bold leading-none tabular-nums">20:00</p>
          <p className="pb-1 text-right text-[0.75rem] text-muted">30 questions<br />40 s each</p>
        </div>
        <div className="mt-4 flex h-2 gap-1">
          <div className="w-[30%] rounded-full bg-success/70" /><div className="w-[45%] rounded-full bg-warn/70" /><div className="w-[25%] rounded-full bg-danger/70" />
        </div>
        <p className="mt-2 flex justify-between text-[0.6875rem] text-subtle"><span>Easy</span><span>Medium</span><span>Hard</span></p>
      </Tile>

      {/* Events */}
      <Tile className="md:col-span-2" tone="ink" icon={Trophy} title="Prepathon & Mockathon" href="/events"
        text="Sit the same paper as students across Pakistan in one window, then watch the live leaderboard.">
        {event ? (
          <div>
            <p className="mb-2 truncate text-[0.75rem] text-white/60">{event.title}</p>
            <Countdown to={event.starts_at} size="sm" tone="dark" />
          </div>
        ) : (
          <div className="space-y-2" aria-hidden>
            {[0, 1, 2].map((i) => <div key={i} className="flex items-center gap-3"><span className="w-4 text-[0.75rem] text-white/50">{i + 1}</span><div className="h-2.5 flex-1 rounded-full bg-white/10" /></div>)}
          </div>
        )}
      </Tile>

      {/* Topic mastery */}
      <Tile className="md:col-span-3" icon={Flame} title="Topic mastery" href="/topics"
        text="Every topic in the syllabus with its question count and your mastery, so you can see what's left.">
        <ul className="divide-y divide-line">
          {topics.map((t, i) => (
            <li key={t.id} className="flex items-center gap-3 py-2 text-[0.875rem]">
              <span className="flex-1 truncate">{t.name}</span>
              <span className="text-[0.75rem] text-subtle tabular-nums">{nf.format(t.questions_count)} questions</span>
              <span className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-3"><span className="block h-full rounded-full bg-brand" style={{ width: `${[64, 38, 82, 15, 51][i % 5]}%` }} /></span>
            </li>
          ))}
        </ul>
      </Tile>

      {/* Formula sheets */}
      <Tile className="md:col-span-3" icon={Sigma} title="Formula sheets" href="/formula-sheets"
        text="Chapter-wise formulas, typeset properly, for the night before.">
        <div className="grid gap-2.5 rounded-2xl bg-surface-2 p-4 text-[0.9375rem]">
          <MathText text={"$x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$"} />
          <MathText text={"$\\sin^2\\theta + \\cos^2\\theta = 1$"} />
          <MathText text={"$\\dfrac{d}{dx}\\left[f(g(x))\\right] = f'(g(x))\\,g'(x)$"} />
        </div>
      </Tile>

      {/* Merit calculator */}
      <Tile className="md:col-span-3" icon={Calculator} title="Merit calculator" href="/aggregate-calculator"
        text="Each university's aggregate formula, worked through with your own marks.">
        {formula && (
          <div>
            <p className="text-[0.75rem] font-medium text-muted">{formula.university}, {formula.program}</p>
            <div className="mt-2 flex h-9 overflow-hidden rounded-xl text-[0.75rem] font-semibold text-white">
              {formula.components.map((c, i) => (
                <div key={c.key} className={cn("grid place-items-center", i === 0 ? "bg-brand" : i === 1 ? "bg-brand/60" : "bg-brand/35")} style={{ width: `${c.weight}%` }}>{c.weight}%</div>
              ))}
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.75rem] text-muted">
              {formula.components.map((c) => <li key={c.key}>{c.label}</li>)}
            </ul>
          </div>
        )}
      </Tile>

      {/* Study plan */}
      <Tile className="md:col-span-3" icon={CalendarDays} title="Study plan" href="/study-plan"
        text="A week of practice laid out from your weak topics, a little every day.">
        <div className="grid grid-cols-7 gap-1.5">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <div key={i} className="text-center">
              <div className="text-[0.6875rem] text-subtle">{d}</div>
              <div className={cn("mt-1.5 h-14 rounded-xl", i === 2 ? "bg-brand" : i % 2 ? "bg-brand/20" : "bg-brand/40")} />
            </div>
          ))}
        </div>
      </Tile>
    </div>
  );
}
