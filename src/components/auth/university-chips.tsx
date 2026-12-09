"use client";
import { Check } from "lucide-react";
import type { EntryTest } from "@/lib/api/types";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function UniversityChips({
  tests, loading, value, onChange, error, label = "Target tests (optional)",
}: { tests?: EntryTest[]; loading?: boolean; value: string[]; onChange: (v: string[]) => void; error?: string; label?: string }) {
  const toggle = (s: string) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {loading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-8 w-20 rounded-full" />)}
        {tests?.map((t) => {
          const on = value.includes(t.short_name);
          return (
            <button
              type="button"
              key={t.id}
              aria-pressed={on}
              onClick={() => toggle(t.short_name)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition",
                on ? "border-ink bg-ink text-ink-fg" : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg",
              )}
            >
              {on && <Check className="size-3" />}
              {t.short_name}
            </button>
          );
        })}
        {!loading && !tests?.length && <p className="text-xs text-subtle">Couldn&apos;t load the test list — you can add targets later in your profile.</p>}
      </div>
      {error && <p className="text-xs text-danger" role="alert">{error}</p>}
    </fieldset>
  );
}
