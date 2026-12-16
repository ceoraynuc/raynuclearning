"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import type { PrepProfile, PrepTarget } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { saveOnboarding } from "@/lib/onboarding";
import { fieldsFor, paperSubjects, readPrep, roundsFor, storePrepLocally } from "@/lib/prep";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/site/logo";
import { UniversityLogo } from "@/components/site/university-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { todayYmd } from "@/components/planner/lib";

const STEPS = ["University", "Field", "Subjects", "Round"] as const;

/**
 * Quick setup: university, field, subjects, round. Four taps for most students.
 * `/welcome?add=1` adds another university to an existing prep profile.
 */
export function Onboarding() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const adding = params.get("add") === "1";
  const editing = params.get("edit");
  const existing = useMemo(() => readPrep(user), [user]);
  const editTarget = editing ? existing?.targets.find((t) => t.test === editing) ?? null : null;

  const tests = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests, staleTime: 10 * 60_000 });
  const subjects = useQuery({ queryKey: ["subjects"], queryFn: api.subjects, staleTime: 10 * 60_000 });

  const [step, setStep] = useState(0);
  const [test, setTest] = useState<string | null>(editTarget?.test ?? null);
  const [field, setField] = useState<string | null>(editTarget?.field ?? null);
  const [chosen, setChosen] = useState<string[]>(editTarget?.subjects ?? []);
  const [round, setRound] = useState<string | null>(editTarget?.round ?? null);
  const [date, setDate] = useState(editTarget?.test_date ?? "");
  const [saving, setSaving] = useState(false);

  const detail = useQuery({ queryKey: ["entry-test", test], queryFn: () => api.entryTest(test!), enabled: !!test, staleTime: 10 * 60_000 });
  const fields = fieldsFor(detail.data);
  const rounds = roundsFor(detail.data);
  const paper = paperSubjects(detail.data);

  if (!user) return null;
  const taken = new Set(adding ? existing?.targets.map((t) => t.test).filter((t) => t !== editing) ?? [] : []);
  const testItem = tests.data?.find((t) => t.slug === test);

  // Picking a field starts from that field's subjects, limited to what the paper has (if known).
  const pickField = (name: string) => {
    setField(name);
    const f = fields.find((x) => x.name === name);
    const base = f?.subjects?.length ? f.subjects : paper;
    const fit = paper.length ? base.filter((s) => paper.includes(s)) : base;
    setChosen(fit.length ? fit : paper);
  };

  const finish = async (skip = false) => {
    setSaving(true);
    try {
      let prep: PrepProfile | null = existing;
      if (!skip && test) {
        const target: PrepTarget = { test, field, subjects: chosen, round, test_date: date || null };
        const others = adding ? existing?.targets.filter((t) => t.test !== test && t.test !== editing) ?? [] : [];
        const targets = [...others, target];
        prep = { targets, active: targets.length - 1 };
      }
      const names = prep?.targets.map((t) => tests.data?.find((x) => x.slug === t.test)?.short_name).filter((x): x is string => !!x) ?? [];
      const active = prep ? prep.targets[prep.active] : null;
      if (prep) storePrepLocally(user.id, prep);
      setUser(await api.updateMe({
        target_universities: names.length ? names : user.target_universities,
        test_date: active?.test_date ?? user.test_date ?? null,
        onboarded: true,
        prep,
      }));
      saveOnboarding(user.id, { done: true, testDate: active?.test_date ?? null, tests: names });
      router.replace("/dashboard");
    } catch (e) {
      toast.error((e as Error).message || "Couldn't save. Please try again.");
      setSaving(false);
    }
  };

  const canNext = [!!test, !!field, chosen.length > 0, !!round][step];
  const next = () => (step === STEPS.length - 1 ? finish() : setStep((s) => s + 1));

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-var(--demo-h))] w-full max-w-2xl flex-col px-4 pt-5 sm:pt-8">
      <div className="flex items-center justify-between">
        <Logo href="/dashboard" short />
        <button
          type="button"
          className="text-[0.875rem] font-semibold text-muted hover:text-fg"
          onClick={() => (adding ? router.back() : finish(true))}
          disabled={saving}
        >
          {adding ? "Cancel" : "Skip for now"}
        </button>
      </div>

      <ol className="mt-6 grid grid-cols-4 gap-1.5" aria-label="Setup steps">
        {STEPS.map((s, i) => (
          <li key={s} className="min-w-0" aria-current={i === step ? "step" : undefined}>
            <span className={cn("block h-1.5 rounded-full transition-colors", i <= step ? "bg-brand" : "bg-surface-3")} />
            <span className={cn("mt-1.5 block truncate text-[0.75rem] font-semibold", i === step ? "text-fg" : "text-subtle")}>{s}</span>
          </li>
        ))}
      </ol>

      <div className="flex-1 pb-28 pt-7">
        {step === 0 && (
          <section aria-labelledby="ob-0">
            <h1 id="ob-0" className="display text-[1.75rem] font-bold sm:text-[2.125rem]">
              {editTarget ? "Change your university" : adding ? "Add another university" : `Hi ${user.name.split(" ")[0]}, which university are you aiming for?`}
            </h1>
            <p className="mt-2 text-[0.9375rem] text-muted">Pick one now. You can add more from Today later.</p>
            <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {tests.isPending && Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[4.5rem] animate-pulse rounded-xl bg-surface-2" />)}
              {tests.data?.filter((t) => !taken.has(t.slug)).map((t) => {
                const on = test === t.slug;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => { setTest(t.slug); setField(null); setChosen([]); setRound(null); setDate(""); }}
                    className={cn(
                      "flex min-w-0 items-center gap-3 rounded-xl border bg-surface p-3 text-left transition-colors",
                      on ? "border-brand ring-1 ring-brand" : "border-line hover:border-line-strong",
                    )}
                  >
                    <UniversityLogo test={t} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{t.short_name}</span>
                      <span className="block truncate text-[0.8125rem] text-muted">{t.university.split(",")[0]}</span>
                    </span>
                    <Tick on={on} />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {step === 1 && (
          <section aria-labelledby="ob-1">
            <Picked testItem={testItem} />
            <h1 id="ob-1" className="display mt-5 text-[1.75rem] font-bold sm:text-[2.125rem]">Which field?</h1>
            <p className="mt-2 text-[0.9375rem] text-muted">This decides your subjects and which aggregate counts.</p>
            {detail.isPending ? (
              <p className="mt-6 flex items-center gap-2 text-[0.9375rem] text-muted"><Loader2 className="size-4 animate-spin" /> Loading this university&apos;s fields</p>
            ) : (
              <div className="mt-6 grid gap-2">
                {fields.map((f) => (
                  <Choice key={f.name} on={field === f.name} onClick={() => pickField(f.name)} title={f.name} sub={f.subjects?.length ? subjectNames(f.subjects, subjects.data) : undefined} />
                ))}
              </div>
            )}
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="ob-2">
            <Picked testItem={testItem} extra={field} />
            <h1 id="ob-2" className="display mt-5 text-[1.75rem] font-bold sm:text-[2.125rem]">Subjects to study</h1>
            <p className="mt-2 text-[0.9375rem] text-muted">We ticked the ones on the {testItem?.short_name ?? "test"} paper for your field. Change them if you like.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {subjects.data?.map((s) => {
                const on = chosen.includes(s.slug);
                const onPaper = paper.includes(s.slug);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setChosen((c) => (on ? c.filter((x) => x !== s.slug) : [...c, s.slug]))}
                    className={cn(
                      "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors",
                      on ? "border-brand bg-brand text-brand-fg" : "border-line-strong bg-surface text-fg hover:bg-surface-2",
                    )}
                  >
                    {on && <Check className="size-4" strokeWidth={2.5} aria-hidden />}
                    {s.name}
                    {!onPaper && paper.length > 0 && <span className={cn("text-[0.75rem] font-medium", on ? "text-brand-fg/75" : "text-subtle")}>not on paper</span>}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {step === 3 && (
          <section aria-labelledby="ob-3">
            <Picked testItem={testItem} extra={field} />
            <h1 id="ob-3" className="display mt-5 text-[1.75rem] font-bold sm:text-[2.125rem]">Which round are you applying in?</h1>
            <p className="mt-2 text-[0.9375rem] text-muted">We&apos;ll build a week-by-week plan that finishes your syllabus before that test.</p>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {rounds.map((r) => (
                <button
                  key={r.name}
                  type="button"
                  aria-pressed={round === r.name}
                  onClick={() => { setRound(r.name); if (r.test_date) setDate(r.test_date); }}
                  className={cn(
                    "rounded-xl border bg-surface px-3 py-3 text-left transition-colors",
                    round === r.name ? "border-brand ring-1 ring-brand" : "border-line hover:border-line-strong",
                  )}
                >
                  <span className="block font-semibold">{r.name}</span>
                  <span className="block text-[0.8125rem] text-muted">{r.test_date ? fmtDate(r.test_date) : "Date not set yet"}</span>
                </button>
              ))}
            </div>
            <label htmlFor="ob-date" className="mt-6 block text-[0.875rem] font-semibold">Test date for this round</label>
            <Input id="ob-date" type="date" min={todayYmd()} value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5 max-w-xs" />
            <p className="mt-1.5 text-[0.8125rem] text-subtle">Check the date on the university&apos;s site. You can change it any time.</p>
          </section>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={saving}><ArrowLeft /> Back</Button>
          ) : <span />}
          <Button size="lg" onClick={next} disabled={!canNext || saving} loading={saving} className="min-w-40">
            {step === STEPS.length - 1 ? "Build my plan" : "Continue"} {!saving && <ArrowRight />}
          </Button>
        </div>
      </div>
    </div>
  );
}

function subjectNames(slugs: string[], list: { slug: string; name: string }[] | undefined) {
  return slugs.map((s) => list?.find((x) => x.slug === s)?.name ?? (s.length <= 3 ? s.toUpperCase() : s[0].toUpperCase() + s.slice(1))).join(", ");
}

export function fmtDate(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
}

function Tick({ on }: { on: boolean }) {
  return (
    <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", on ? "border-brand bg-brand text-brand-fg" : "border-line-strong")}>
      {on && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
    </span>
  );
}

function Choice({ on, onClick, title, sub }: { on: boolean; onClick: () => void; title: string; sub?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-xl border bg-surface px-4 py-3.5 text-left transition-colors",
        on ? "border-brand ring-1 ring-brand" : "border-line hover:border-line-strong",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {sub && <span className="block truncate text-[0.8125rem] text-muted">{sub}</span>}
      </span>
      <Tick on={on} />
    </button>
  );
}

function Picked({ testItem, extra }: { testItem?: { slug: string; short_name: string; logo_url?: string | null }; extra?: string | null }) {
  if (!testItem) return null;
  return (
    <div className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-3.5">
      <UniversityLogo test={testItem} size="sm" className="rounded-full" />
      <span className="text-[0.875rem] font-semibold">{testItem.short_name}</span>
      {extra && <span className="text-[0.875rem] text-muted">{extra}</span>}
    </div>
  );
}
