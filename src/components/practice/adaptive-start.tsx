"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, Gauge, Target } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, NativeSelect } from "@/components/ui/input";
import { LimitNotice } from "@/components/quiz/limit-notice";
import { cn, pct } from "@/lib/utils";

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
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Entry test (optional)" htmlFor="ad-test">
            <NativeSelect id="ad-test" value={test?.slug || ""} onChange={(e) => { setTestSlug(e.target.value); setSubjectIds([]); }}>
              <option value="">Any test</option>
              {testsQ.data?.map((t) => <option key={t.id} value={t.slug}>{t.short_name}</option>)}
            </NativeSelect>
          </Field>
          <Field label="Number of questions" htmlFor="ad-count">
            <NativeSelect id="ad-count" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[10, 20, 30, 50].map((n) => <option key={n} value={n}>{n} questions</option>)}
            </NativeSelect>
          </Field>
        </div>
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-medium">Subjects <span className="font-normal text-subtle">(leave empty for all)</span></legend>
          <div className="flex flex-wrap gap-2">
            {subjects.map((s) => {
              const on = subjectIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSubjectIds((ids) => (on ? ids.filter((x) => x !== s.id) : [...ids, s.id]))}
                  className={cn("rounded-full border px-3.5 py-1.5 text-sm transition", on ? "border-ink bg-ink text-ink-fg" : "border-line text-muted hover:text-fg")}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={start} loading={busy}>
            {status === "authenticated" ? "Build my adaptive test" : "Log in to start"} <ArrowRight />
          </Button>
          {usage && (
            <p className="text-sm text-muted">
              {usage.limit === null ? "Unlimited adaptive tests on your plan" : `${usage.remaining ?? 0} of ${usage.limit} adaptive tests left today`}
            </p>
          )}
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
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">How questions are chosen</p>
          <ul className="mt-4 space-y-4 text-sm">
            <li className="flex gap-3"><Target className="mt-0.5 size-4 shrink-0 text-muted" /><span><b className="font-medium">Accuracy</b> — topics you miss more often get more weight.</span></li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-muted" /><span><b className="font-medium">Recency</b> — topics you haven&apos;t touched in a while come back.</span></li>
            <li className="flex gap-3"><Gauge className="mt-0.5 size-4 shrink-0 text-muted" /><span><b className="font-medium">Difficulty</b> — harder questions appear as your mastery grows.</span></li>
          </ul>
        </Card>
        {status === "authenticated" && (
          <Card className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">Your weakest topics now</p>
            {weakQ.data && weakQ.data.length > 0 ? (
              <ul className="mt-3 divide-y divide-line">
                {weakQ.data.slice(0, 5).map((t) => (
                  <li key={t.topic.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="min-w-0 truncate">{t.topic.name}</span>
                    <span className="font-mono text-xs text-muted">{pct(t.accuracy)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">No history yet — your first adaptive test samples every topic, then sharpens as you answer.</p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
