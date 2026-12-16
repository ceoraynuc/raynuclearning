"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { api, ApiError } from "@/lib/api/client";
import type { AggregateFormula, AggregateResult } from "@/lib/api/types";
import { Card, CardContent } from "@/components/ui/card";
import { Field, Input, NativeSelect } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Vals = Record<string, { obtained: string; total: string }>;

function initialValues(f: AggregateFormula | undefined): Vals {
  const v: Vals = {};
  for (const c of f?.components ?? []) v[c.key] = { obtained: "", total: c.max_marks ? String(c.max_marks) : "" };
  return v;
}

/** `compact` drops the sticky offset used under the marketing header (for use inside the app shell). */
export function AggregateCalculator({ formulas, compact = false }: { formulas: AggregateFormula[]; compact?: boolean }) {
  const params = useSearchParams();
  const initialSlug = formulas.some((f) => f.slug === params.get("formula")) ? params.get("formula")! : formulas[0].slug;
  const [slug, setSlug] = useState(initialSlug);
  const formula = formulas.find((f) => f.slug === slug)!;
  const [values, setValues] = useState<Vals>(() => initialValues(formula));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const groups = useMemo(() => {
    const m = new Map<string, AggregateFormula[]>();
    for (const f of formulas) m.set(f.university, [...(m.get(f.university) ?? []), f]);
    return [...m.entries()];
  }, [formulas]);

  const calc = useMutation<AggregateResult, Error, Record<string, { obtained: number; total: number }>>({
    mutationFn: (v) => api.calculateAggregate(slug, v),
  });

  function choose(next: string) {
    setSlug(next);
    setValues(initialValues(formulas.find((f) => f.slug === next)));
    setErrors({});
    calc.reset();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const payload: Record<string, { obtained: number; total: number }> = {};
    for (const c of formula.components) {
      const o = Number(values[c.key]?.obtained);
      const t = Number(values[c.key]?.total);
      if (values[c.key]?.obtained === "" || Number.isNaN(o) || o < 0) errs[c.key] = "Enter your marks.";
      else if (!t || t <= 0) errs[c.key] = "Enter total marks.";
      else if (o > t) errs[c.key] = "Obtained can't be more than total.";
      payload[c.key] = { obtained: o, total: t };
    }
    setErrors(errs);
    if (Object.keys(errs).length === 0) calc.mutate(payload);
  }

  const result = calc.data;
  const apiErr = calc.error instanceof ApiError ? calc.error : null;

  const shades = ["bg-brand", "bg-brand/60", "bg-brand/35", "bg-brand/20"];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr] [&>*]:min-w-0">
      <Card>
        <CardContent className="sm:p-7">
          <form onSubmit={submit} noValidate className="space-y-6">
            <Field label="University and programme" htmlFor="formula">
              <NativeSelect id="formula" value={slug} onChange={(e) => choose(e.target.value)} className="h-12 text-[0.9375rem]">
                {groups.map(([uni, fs]) => (
                  <optgroup key={uni} label={uni}>
                    {fs.map((f) => <option key={f.slug} value={f.slug}>{f.university}: {f.program}</option>)}
                  </optgroup>
                ))}
              </NativeSelect>
            </Field>

            <div>
              <div className="flex h-9 overflow-hidden rounded-xl text-[0.75rem] font-semibold" aria-hidden>
                {formula.components.map((c, i) => (
                  <div key={c.key} className={`grid place-items-center ${shades[i % shades.length]} ${i < 2 ? "text-white" : "text-brand"}`} style={{ width: `${c.weight}%` }}>{c.weight}%</div>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant={formula.confidence === "high" ? "success" : formula.confidence === "medium" ? "warn" : "danger"} className="capitalize">{formula.confidence} confidence</Badge>
                <span className="text-[0.75rem] text-subtle">Weights from public sources</span>
              </div>
            </div>

            <div className="divide-y divide-line rounded-2xl ring-1 ring-line">
              {formula.components.map((c, i) => (
                <fieldset key={c.key} className="p-4 sm:p-5">
                  <legend className="sr-only">{c.label}</legend>
                  <div className="flex items-center gap-2.5">
                    <span className={`size-2.5 rounded-full ${shades[i % shades.length]}`} aria-hidden />
                    <p className="flex-1 text-[0.875rem] font-semibold">{c.label}</p>
                    <span className="text-[0.8125rem] font-medium text-muted">{c.weight}% weight</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <label htmlFor={`${c.key}-o`} className="sr-only">{c.label}: marks obtained</label>
                    <Input
                      id={`${c.key}-o`} inputMode="decimal" type="number" min={0} step="any" placeholder="Your marks"
                      value={values[c.key]?.obtained ?? ""} aria-invalid={!!errors[c.key]}
                      onChange={(e) => setValues((v) => ({ ...v, [c.key]: { ...v[c.key], obtained: e.target.value } }))}
                    />
                    <span className="shrink-0 whitespace-nowrap text-[0.875rem] text-muted">out of</span>
                    <label htmlFor={`${c.key}-t`} className="sr-only">{c.label}: total marks</label>
                    <Input
                      id={`${c.key}-t`} inputMode="decimal" type="number" min={1} step="any" placeholder="Total"
                      value={values[c.key]?.total ?? ""} aria-invalid={!!errors[c.key]}
                      onChange={(e) => setValues((v) => ({ ...v, [c.key]: { ...v[c.key], total: e.target.value } }))}
                    />
                  </div>
                  {errors[c.key] && <p className="mt-2 text-xs text-danger" role="alert">{errors[c.key]}</p>}
                </fieldset>
              ))}
            </div>
            {apiErr && <p className="text-sm text-danger" role="alert">{apiErr.message}</p>}
            <Button type="submit" size="lg" loading={calc.isPending} className="w-full sm:w-auto">Calculate aggregate</Button>
          </form>
        </CardContent>
      </Card>

      <div className={`space-y-4 lg:sticky lg:self-start ${compact ? "lg:top-6" : "lg:top-24"}`}>
        <Card variant="ink">
          <CardContent className="sm:p-7" aria-live="polite">
            <p className="text-[0.875rem] font-medium opacity-70">Your aggregate</p>
            <p className="display mt-3 text-[4.5rem] font-bold tabular-nums">
              {result ? <>{result.aggregate.toFixed(2)}<span className="text-[2rem] opacity-50">%</span></> : <span className="opacity-30">0.00%</span>}
            </p>
            <p className="mt-1 text-[0.8125rem] opacity-60">{formula.university}, {formula.program}</p>
            {result ? (
              <ul className="mt-7 space-y-4">
                {result.breakdown.map((b) => (
                  <li key={b.key}>
                    <div className="flex justify-between gap-4 text-[0.8125rem]">
                      <span className="opacity-80">{b.label}</span>
                      <span className="shrink-0 font-semibold tabular-nums">{b.contribution.toFixed(2)} <span className="font-normal opacity-50">of {b.weight}</span></span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10 dark:bg-surface-3">
                      <div className="h-full rounded-full bg-[#a6e0ce]" style={{ width: `${(b.contribution / Math.max(1, b.weight)) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-7 text-[0.875rem] leading-relaxed opacity-60">Enter your marks and press Calculate. You&apos;ll see how much each part adds to your aggregate.</p>
            )}
          </CardContent>
        </Card>
        {(formula.notes || formula.source_url) && (
          <div className="rounded-[20px] bg-surface-2 p-5 text-[0.8125rem] leading-relaxed text-muted">
            {formula.notes && <p>{formula.notes}</p>}
            {formula.source_url && (
              <a href={formula.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 font-medium text-brand hover:underline">
                Source: {new URL(formula.source_url).hostname.replace(/^www\./, "")} <ExternalLink className="size-3" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Every formula at a glance: university, programme and the weight of each part. */
export function FormulaTable({ formulas }: { formulas: AggregateFormula[] }) {
  return (
    <div className="relative overflow-x-auto rounded-[24px] bg-surface ring-1 ring-line">
      <table className="w-full min-w-[640px] text-[0.875rem]">
        <thead>
          <tr className="text-left text-[0.8125rem] text-muted">
            <th className="px-6 py-4 font-medium">University and programme</th>
            <th className="px-6 py-4 font-medium">Weights</th>
            <th className="px-6 py-4 text-right font-medium"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {formulas.map((f) => (
            <tr key={f.slug} className="border-t border-line align-top">
              <td className="px-6 py-4">
                <p className="font-semibold">{f.university}</p>
                <p className="text-[0.8125rem] text-muted">{f.program}</p>
              </td>
              <td className="px-6 py-4">
                <ul className="flex flex-wrap gap-1.5">
                  {f.components.map((c) => (
                    <li key={c.key} className="rounded-lg bg-surface-2 px-2 py-1 text-[0.75rem]">
                      <span className="text-muted">{c.label}</span> <span className="font-semibold">{c.weight}%</span>
                    </li>
                  ))}
                </ul>
              </td>
              <td className="px-6 py-4 text-right">
                <a href={`?formula=${f.slug}#calculator`} className="whitespace-nowrap font-medium text-brand hover:underline">Calculate</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
