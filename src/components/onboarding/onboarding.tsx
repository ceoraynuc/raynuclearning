"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, Coffee, RotateCcw, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import type { BlockType } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { daysUntil, saveOnboarding } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { HABIT_IDEAS } from "@/components/planner/habits";
import { habitsKey, plannerKey, todayYmd } from "@/components/planner/lib";

type Row = { on: boolean; title: string; type: BlockType; start: string; end: string; subjectId: number | null; icon: React.ElementType };

const STEPS = ["Your tests", "Test date", "Today's plan", "Habits"];

export function Onboarding() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const tests = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests, staleTime: 10 * 60_000 });
  const subjects = useQuery({ queryKey: ["subjects"], queryFn: api.subjects, staleTime: 10 * 60_000 });
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>(user?.target_universities ?? []);
  const [testDate, setTestDate] = useState("");
  const [rows, setRows] = useState<Row[]>([
    { on: true, title: "Practice", type: "practice", start: "16:00", end: "17:00", subjectId: null, icon: Target },
    { on: true, title: "Break", type: "break", start: "17:00", end: "17:15", subjectId: null, icon: Coffee },
    { on: true, title: "Revision", type: "revision", start: "17:15", end: "18:00", subjectId: null, icon: RotateCcw },
  ]);
  const [habits, setHabits] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [saving, setSaving] = useState(false);
  const [planChosen, setPlanChosen] = useState(false);

  if (!user) return null;
  const d = daysUntil(testDate || null);
  const subjectName = (id: number | null) => subjects.data?.find((s) => s.id === id)?.name;

  const finish = async (withPlan: boolean, withHabits: boolean) => {
    setSaving(true);
    const today = todayYmd();
    try {
      // Saved to the profile (test_date / onboarded_at in the API) and on this device as a fallback.
      setUser(await api.updateMe({ target_universities: picked, test_date: testDate || null, onboarded: true }));
      if (withPlan) {
        for (const r of rows.filter((x) => x.on)) {
          const sub = subjectName(r.subjectId);
          await api.createBlock({
            title: sub && r.type !== "break" ? `${sub} ${r.title.toLowerCase()}` : r.title, type: r.type, start_date: today,
            start_time: r.start, end_time: r.end, subject_id: r.type === "break" ? null : r.subjectId,
          });
        }
      }
      if (withHabits) for (const name of habits.slice(0, 3)) await api.createHabit({ name, frequency: "daily" }, today);
      saveOnboarding(user.id, { done: true, testDate: testDate || null, tests: picked });
      void qc.invalidateQueries({ queryKey: plannerKey });
      void qc.invalidateQueries({ queryKey: habitsKey });
      router.replace("/dashboard");
    } catch (e) {
      toast.error((e as Error).message || "Couldn't save. Please try again.");
      setSaving(false);
    }
  };

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pb-28 pt-5 sm:pt-8">
      <div className="mb-8 flex items-center justify-between">
        <Logo href="/dashboard" short />
        <button type="button" className="text-[14px] font-semibold text-muted hover:text-fg" onClick={() => finish(false, false)} disabled={saving}>Skip setup</button>
      </div>

      {/* progress */}
      <div className="mb-8">
        <div className="flex gap-1.5" aria-hidden>
          {STEPS.map((s, i) => <span key={s} className={cn("h-2 flex-1 rounded-full transition-colors", i <= step ? "bg-brand" : "bg-surface-3")} />)}
        </div>
        <p className="mt-2 text-[13px] font-semibold text-muted">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
      </div>

      <div className="flex-1">
        {step === 0 && (
          <section aria-labelledby="ob-0">
            <h1 id="ob-0" className="display text-[30px] font-bold sm:text-[36px]">Hi {user.name.split(" ")[0]}! Which tests are you preparing for?</h1>
            <p className="mt-3 text-[15px] text-muted">Pick one or more. We&apos;ll use their patterns for your practice and grand tests.</p>
            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {tests.isPending && Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-2" />)}
              {tests.data?.map((t) => {
                const on = picked.includes(t.short_name);
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPicked((p) => (on ? p.filter((x) => x !== t.short_name) : [...p, t.short_name]))}
                    className={cn(
                      "flex min-w-0 items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition",
                      on ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-line-strong",
                    )}
                  >
                    <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2", on ? "border-brand bg-brand text-brand-fg" : "border-line-strong")}>{on && <Check className="size-4" strokeWidth={3} />}</span>
                    <span className="min-w-0">
                      <span className="block font-bold">{t.short_name}</span>
                      <span className="block truncate text-[12.5px] text-muted">{t.university}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {step === 1 && (
          <section aria-labelledby="ob-1">
            <h1 id="ob-1" className="display text-[30px] font-bold sm:text-[36px]">When is your test?</h1>
            <p className="mt-3 text-[15px] text-muted">A rough date is fine. Today will count down to it. You can change it later.</p>
            <label htmlFor="ob-date" className="mt-6 block text-sm font-semibold">Test date</label>
            <Input id="ob-date" type="date" min={todayYmd()} value={testDate} onChange={(e) => setTestDate(e.target.value)} className="mt-1.5 h-12 max-w-xs text-base" />
            {d !== null && d >= 0 && (
              <p className="mt-4 rounded-2xl bg-brand-soft px-4 py-3 text-[15px] font-semibold text-brand">
                {d === 0 ? "That's today. Good luck!" : `${d} day${d === 1 ? "" : "s"} to go. Plenty of time to make steady progress.`}
              </p>
            )}
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="ob-2">
            <h1 id="ob-2" className="display text-[30px] font-bold sm:text-[36px]">Plan a little of today?</h1>
            <p className="mt-3 text-[15px] text-muted">Optional. Untick what you don&apos;t want, adjust the times, then add. You can change everything in Plan.</p>
            <ul className="mt-6 space-y-2.5">
              {rows.map((r, i) => (
                <li key={i} className={cn("rounded-2xl border-2 p-3.5 transition", r.on ? "border-brand/40 bg-surface" : "border-line bg-surface-2 opacity-60")}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={r.on}
                      aria-label={`Include ${r.title}`}
                      onChange={(e) => setRows((x) => x.map((y, j) => (j === i ? { ...y, on: e.target.checked } : y)))}
                      className="size-5 accent-[var(--brand)]"
                    />
                    <r.icon className="size-5 text-muted" />
                    <span className="flex-1 font-bold">{r.title}</span>
                    <input type="time" aria-label={`${r.title} start`} value={r.start} onChange={(e) => setRows((x) => x.map((y, j) => (j === i ? { ...y, start: e.target.value } : y)))} className="w-[104px] rounded-lg border border-line bg-surface px-2 py-1 text-sm" />
                    <span className="text-subtle">–</span>
                    <input type="time" aria-label={`${r.title} end`} value={r.end} onChange={(e) => setRows((x) => x.map((y, j) => (j === i ? { ...y, end: e.target.value } : y)))} className="w-[104px] rounded-lg border border-line bg-surface px-2 py-1 text-sm" />
                  </div>
                  {r.type !== "break" && r.on && (
                    <NativeSelect aria-label={`${r.title} subject`} className="mt-2.5 h-10" value={r.subjectId ?? ""} onChange={(e) => setRows((x) => x.map((y, j) => (j === i ? { ...y, subjectId: e.target.value ? Number(e.target.value) : null } : y)))}>
                      <option value="">Any subject</option>
                      {subjects.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </NativeSelect>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {step === 3 && (
          <section aria-labelledby="ob-3">
            <h1 id="ob-3" className="display text-[30px] font-bold sm:text-[36px]">Pick up to 3 small habits</h1>
            <p className="mt-3 text-[15px] text-muted">Optional. You&apos;ll check them in from Today and build streaks.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {[...HABIT_IDEAS, ...habits.filter((h) => !HABIT_IDEAS.includes(h))].map((h) => {
                const on = habits.includes(h);
                return (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={on}
                    disabled={!on && habits.length >= 3}
                    onClick={() => setHabits((x) => (on ? x.filter((y) => y !== h) : [...x, h]))}
                    className={cn("inline-flex items-center gap-1.5 rounded-full border-2 px-4 py-2 text-[14px] font-bold transition disabled:opacity-40", on ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface hover:border-line-strong")}
                  >
                    {on && <Check className="size-4" strokeWidth={3} />} {h}
                  </button>
                );
              })}
            </div>
            <form
              className="mt-4 flex max-w-md gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const v = custom.trim();
                if (v && habits.length < 3 && !habits.includes(v)) setHabits((x) => [...x, v]);
                setCustom("");
              }}
            >
              <Input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Or write your own" maxLength={80} aria-label="Your own habit" />
              <Button type="submit" variant="secondary" disabled={!custom.trim() || habits.length >= 3}>Add</Button>
            </form>
          </section>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur"><div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-3">
        {step > 0 && <Button variant="ghost" size="lg" onClick={() => setStep((s) => s - 1)} disabled={saving}><ArrowLeft /> Back</Button>}
        <div className="ml-auto flex gap-2">
          {step === 2 && <Button variant="secondary" size="lg" onClick={next}>Not now</Button>}
          {step === 3 && <Button variant="secondary" size="lg" onClick={() => finish(planChosen, false)} loading={saving}>Skip</Button>}
          {step < 2 && <Button size="lg" onClick={next} disabled={step === 0 && picked.length === 0}>{step === 1 && !testDate ? "Not sure yet" : "Continue"} <ArrowRight /></Button>}
          {step === 2 && <Button size="lg" onClick={() => { setPlanChosen(true); next(); }} disabled={!rows.some((r) => r.on)}>Add to today <ArrowRight /></Button>}
          {step === 3 && <Button size="lg" onClick={() => finish(planChosen, true)} disabled={habits.length === 0} loading={saving}>Finish <ArrowRight /></Button>}
        </div>
      </div></div>
    </div>
  );
}
