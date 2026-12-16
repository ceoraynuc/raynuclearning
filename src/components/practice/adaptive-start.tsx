"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Clock, Gauge, Target } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, NativeSelect } from "@/components/ui/input";
import { Segmented } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { LimitNotice } from "@/components/quiz/limit-notice";
import { cn } from "@/lib/utils";

const weights = [
  { icon: Target, title: "Accuracy", text: "Topics you miss more often get more questions." },
  { icon: Clock, title: "Recency", text: "Topics you haven't touched in a while come back." },
  { icon: Gauge, title: "Difficulty", text: "Harder questions arrive as your mastery grows." },
];

export function AdaptiveStart() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAuth();
  const testsQ = useQuery({ queryKey: ["entry-tests"], queryFn: api.entryTests });
  const subjectsQ = useQuery({ queryKey: ["subjects"], queryFn: api.subjects });
  const weakQ = useQuery({ queryKey: ["analytics", "topics"], queryFn: () => api.topicStats(), enabled: status === "authenticated" });
  const overviewQ = useQuery({ queryKey: ["analytics", "overview"], queryFn: api.overview, enabled: status === "authenticated" });
  const [testSlug, setTestSlug] = useState(sp.get("test") || "");
  const [subjectIds, setSubjectIds] = useState<number[]>([]);
  const [count, setCount] = useState(20);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const test = testsQ.data?.find((t) => t.slug === testSlug || String(t.id) === testSlug);
  const testDetailQ = useQuery({ queryKey: ["entry-test", test?.slug], queryFn: () => api.entryTest(test!.slug), enabled: !!test });
  const allowed = testDetailQ.data ? new Set(testDetailQ.data.subjects.map((s) => s.id)) : null;
  const subjects = (subjectsQ.data || []).filter((s) => !allowed || allowed.has(s.id));
  const usage = overviewQ.data?.limits.daily_adaptive_tests;
  const weak = (weakQ.data || []).filter((t) => t.attempted > 0).slice(0, 6);

  const start = async () => {
    if (status !== "authenticated") return router.push(`/login?next=${encodeURIComponent(pathname)}`);
    setBusy(true);
    setError(null);
    try {
      const a = await api.startAdaptive({ entry_test_id: test?.id, subject_ids: subjectIds.length ? subjectIds : undefined, count });
      router.push(`/practice/session/${a.id}`);
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card variant="raised" className="self-start p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Entry test" htmlFor="ad-test" hint="Limits subjects to the test's pattern">
            <NativeSelect id="ad-test" value={test?.slug || ""} onChange={(e) => { setTestSlug(e.target.value); setSubjectIds([]); }}>
              <option value="">Any entry test</option>
              {testsQ.data?.map((t) => <option key={t.id} value={t.slug}>{t.short_name}</option>)}
            </NativeSelect>
          </Field>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Questions</span>
            <Segmented label="Number of questions" value={String(count)} onChange={(v) => setCount(Number(v))} options={[10, 20, 30, 50].map((n) => ({ value: String(n), label: String(n) }))} className="w-full [&>button]:flex-1" />
          </div>
        </div>

        <fieldset className="mt-7">
          <legend className="mb-3 text-sm font-medium">Subjects <span className="font-normal text-subtle">— leave all off to mix every subject</span></legend>
          {subjectsQ.isLoading ? (
            <Skeleton className="h-9" />
          ) : (
            <div className="flex flex-wrap gap-2">
              {subjects.map((s) => {
                const on = subjectIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSubjectIds((ids) => (on ? ids.filter((x) => x !== s.id) : [...ids, s.id]))}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.8125rem] font-medium transition",
                      on ? "bg-brand text-brand-fg" : "bg-surface text-muted ring-1 ring-line hover:text-fg hover:ring-line-strong",
                    )}
                  >
                    {on && <Check className="size-3.5" strokeWidth={3} />}
                    {s.name}
                  </button>
                );
              })}
            </div>
          )}
        </fieldset>

        <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          {usage ? (
            <p className="text-sm text-muted">
              {usage.limit === null ? "Unlimited adaptive tests on your plan." : <><span className="font-semibold text-fg">{usage.remaining ?? 0} of {usage.limit}</span> adaptive tests left today.{(usage.remaining ?? 0) <= 0 && <> <Link href="/billing?upgrade=pro" className="font-medium text-brand hover:underline">Go Pro for unlimited</Link></>}</>}
            </p>
          ) : <span />}
          <Button size="lg" onClick={start} loading={busy} disabled={!!usage && usage.limit !== null && (usage.remaining ?? 0) <= 0}>
            {status === "authenticated" ? "Build my test" : "Log in to start"}
          </Button>
        </div>
        {error ? (
          <div className="mt-5">
            <LimitNotice error={error} />
            {!(error as { code?: string }).code?.match(/plan_limit_reached|pro_required/) && <p className="text-sm text-danger" role="alert">{(error as Error).message}</p>}
          </div>
        ) : null}
      </Card>

      <div className="space-y-4">
        <Card className="p-5">
          <h2 className="text-[0.9375rem] font-semibold">How questions are picked</h2>
          <ul className="mt-4 space-y-4">
            {weights.map((w) => (
              <li key={w.title} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><w.icon className="size-4" /></span>
                <span className="text-sm leading-snug"><span className="font-semibold">{w.title}.</span> <span className="text-muted">{w.text}</span></span>
              </li>
            ))}
          </ul>
        </Card>
        {status === "authenticated" && (
          <Card className="p-5">
            <h2 className="text-[0.9375rem] font-semibold">Where it will focus</h2>
            {weakQ.isLoading ? (
              <Skeleton className="mt-4 h-32" />
            ) : weak.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {weak.map((t) => (
                  <li key={t.topic.id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate">{t.topic.name}</span>
                      <span className="text-[0.8125rem] font-semibold tabular-nums">{Math.round(t.mastery)}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                      <div className={cn("h-full rounded-full", t.mastery < 40 ? "bg-danger" : t.mastery < 70 ? "bg-warn" : "bg-success")} style={{ width: `${Math.max(4, t.mastery)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">No history yet. Your first adaptive test samples every topic, then sharpens as you answer.</p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
