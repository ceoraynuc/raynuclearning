"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Clock, FileQuestion, Lock, Timer } from "lucide-react";
import { api } from "@/lib/api/client";
import type { Mock } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/input";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn } from "@/lib/utils";

export function MocksList() {
  const { status } = useAuth();
  const sp = useSearchParams();
  const router = useRouter();
  const test = sp.get("test") ?? "";
  const q = useQuery({ queryKey: ["mocks", status], queryFn: () => api.mocks(), enabled: status !== "loading" });

  const setTest = (slug: string) => router.replace(slug ? `/mocks?test=${slug}` : "/mocks", { scroll: false });

  if (q.isPending) return <CardGridSkeleton className="mt-8" />;
  if (q.isError) return <ErrorState className="mt-8" error={q.error} onRetry={() => q.refetch()} />;

  const tests = new Map<string, string>();
  for (const m of q.data) if (m.entry_test) tests.set(m.entry_test.slug, m.entry_test.short_name);
  const shown = q.data.filter((m) => !test || m.entry_test?.slug === test);
  const groups = new Map<string, { name: string; mocks: Mock[] }>();
  for (const m of shown) {
    const k = m.entry_test?.slug ?? "other";
    if (!groups.has(k)) groups.set(k, { name: m.entry_test?.short_name ?? "Other", mocks: [] });
    groups.get(k)!.mocks.push(m);
  }

  return (
    <div className="mt-8">
      <div className="hidden flex-wrap gap-1.5 sm:flex" role="radiogroup" aria-label="Entry test">
        {[["", "All tests"] as const, ...tests.entries()].map(([slug, name]) => (
          <button
            key={slug}
            role="radio"
            aria-checked={test === slug}
            onClick={() => setTest(slug)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition",
              test === slug ? "border-ink bg-ink text-ink-fg" : "border-line bg-surface text-muted hover:text-fg",
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <NativeSelect className="sm:hidden" value={test} onChange={(e) => setTest(e.target.value)} aria-label="Entry test">
        <option value="">All tests</option>
        {[...tests.entries()].map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
      </NativeSelect>

      {shown.length === 0 ? (
        <EmptyState className="mt-6" icon={Timer} title="No mocks for this test yet" description="We build mocks once the question bank covers the full pattern." />
      ) : (
        <div className="mt-8 space-y-10">
          {[...groups.entries()].map(([slug, g]) => (
            <section key={slug} aria-labelledby={`g-${slug}`}>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 id={`g-${slug}`} className="font-semibold tracking-tight">{g.name}</h2>
                {slug !== "other" && <Link href={`/tests/${slug}`} className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">Test pattern</Link>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.mocks.map((m) => <MockCard key={m.slug} mock={m} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function MockCard({ mock: m }: { mock: Mock }) {
  return (
    <Link href={`/mocks/${m.slug}`} className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft">
      <div className="flex items-start justify-between gap-2">
        <span className="grid size-10 place-items-center rounded-xl border border-line bg-surface-2"><Timer className="size-[18px]" aria-hidden /></span>
        {m.is_pro ? <Badge variant="ink">{m.locked && <Lock />}Pro</Badge> : <Badge variant="outline">Free</Badge>}
      </div>
      <h3 className="mt-4 font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">{m.title}</h3>
      {m.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{m.description}</p>}
      <div className="mt-auto flex gap-4 pt-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1"><FileQuestion className="size-3.5" />{m.questions_count} MCQs</span>
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{m.duration_minutes} min</span>
      </div>
    </Link>
  );
}
