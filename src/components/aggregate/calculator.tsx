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

export function AggregateCalculator({ formulas }: { formulas: AggregateFormula[] }) {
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

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <Card>
        <CardContent>
          <form onSubmit={submit} noValidate className="space-y-5">
            <Field label="University & programme" htmlFor="formula">
              <NativeSelect id="formula" value={slug} onChange={(e) => choose(e.target.value)}>
                {groups.map(([uni, fs]) => (
                  <optgroup key={uni} label={uni}>
                    {fs.map((f) => <option key={f.slug} value={f.slug}>{f.program}</option>)}
                  </optgroup>
                ))}
              </NativeSelect>
            </Field>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <Badge variant={formula.confidence === "high" ? "success" : formula.confidence === "medium" ? "warn" : "danger"}>{formula.confidence} confidence</Badge>
              {formula.components.map((c) => <Badge key={c.key}>{c.label} {c.weight}%</Badge>)}
            </div>
            {formula.components.map((c) => (
              <fieldset key={c.key} className="rounded-xl border border-line p-4">
                <legend className="px-1 text-sm font-medium">{c.label} <span className="text-muted">· {c.weight}%</span></legend>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Obtained" htmlFor={`${c.key}-o`}>
                    <Input
                      id={`${c.key}-o`} inputMode="decimal" type="number" min={0} step="any"
                      value={values[c.key]?.obtained ?? ""} aria-invalid={!!errors[c.key]}
                      onChange={(e) => setValues((v) => ({ ...v, [c.key]: { ...v[c.key], obtained: e.target.value } }))}
                    />
                  </Field>
                  <Field label="Total" htmlFor={`${c.key}-t`}>
                    <Input
                      id={`${c.key}-t`} inputMode="decimal" type="number" min={1} step="any"
                      value={values[c.key]?.total ?? ""} aria-invalid={!!errors[c.key]}
                      onChange={(e) => setValues((v) => ({ ...v, [c.key]: { ...v[c.key], total: e.target.value } }))}
                    />
                  </Field>
                </div>
                {errors[c.key] && <p className="mt-2 text-xs text-danger" role="alert">{errors[c.key]}</p>}
              </fieldset>
            ))}
            {apiErr && <p className="text-sm text-danger" role="alert">{apiErr.message}</p>}
            <Button type="submit" size="lg" loading={calc.isPending} className="w-full sm:w-auto">Calculate aggregate</Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <Card className={result ? "border-ink" : ""}>
          <CardContent aria-live="polite">
            <p className="text-sm text-muted">Your aggregate</p>
            <p className="mt-2 font-display text-7xl leading-none tabular-nums">
              {result ? result.aggregate.toFixed(2) : "—"}<span className="text-3xl text-muted">%</span>
            </p>
            <p className="mt-2 text-xs text-subtle">{formula.university} · {formula.program}</p>
            {result && (
              <ul className="mt-6 space-y-3">
                {result.breakdown.map((b) => (
                  <li key={b.key}>
                    <div className="flex justify-between text-sm">
                      <span>{b.label}</span>
                      <span className="tabular-nums">{b.contribution.toFixed(2)} <span className="text-subtle">/ {b.weight}</span></span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-ink" style={{ width: `${(b.contribution / Math.max(1, b.weight)) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        {(formula.notes || formula.source_url) && (
          <div className="rounded-2xl border border-line bg-surface-2 p-4 text-xs leading-relaxed text-muted">
            {formula.notes && <p>{formula.notes}</p>}
            {formula.source_url && (
              <a href={formula.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 underline underline-offset-2">
                Source: {new URL(formula.source_url).hostname.replace(/^www\./, "")} <ExternalLink className="size-3" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
