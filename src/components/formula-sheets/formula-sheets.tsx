"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Download, Lock, Sigma } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { LibraryItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Markdown } from "@/components/ui/markdown";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Segmented } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/** Count formulas in a sheet: table rows with math, plus display/inline math lines. */
function countFormulas(body: string) {
  const lines = body.split("\n").filter((l) => l.includes("$"));
  return lines.length;
}

function SheetRow({ item, n }: { item: LibraryItem; n: number }) {
  const [open, setOpen] = useState(false);
  const q = useQuery({ queryKey: ["library-item", item.slug], queryFn: () => api.libraryItem(item.slug), enabled: open && !item.locked });
  const count = q.data?.body ? countFormulas(q.data.body) : null;
  return (
    <li className="border-b border-line last:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-4 py-4 text-left transition hover:bg-surface-2/60 sm:px-5"
      >
        <span className="display w-7 shrink-0 text-[1.25rem] font-bold tabular-nums text-subtle">{String(n).padStart(2, "0")}</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-[0.9375rem] font-semibold">{item.title}</span>
            {item.locked && <Badge variant="pro"><Lock /> Pro</Badge>}
            {item.is_sample && <Badge>Sample</Badge>}
          </span>
          <span className="mt-0.5 block truncate text-[0.8125rem] text-muted">{[item.topic?.name, item.entry_test?.short_name].filter(Boolean).join(", ") || item.subject?.name}</span>
        </span>
        {count !== null && (
          <span className="hidden items-center gap-2 text-[0.75rem] text-muted sm:flex">
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: 8 }).map((_, i) => (
                <span key={i} className={cn("h-3 w-1 rounded-full", i < Math.min(8, Math.ceil(count / 2)) ? "bg-brand" : "bg-surface-3")} />
              ))}
            </span>
            {count} formulas
          </span>
        )}
        <ChevronDown className={cn("size-4 shrink-0 text-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="px-4 pb-6 sm:px-5 sm:pl-16">
          {item.locked ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl bg-surface-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">This sheet is part of Pro, with the full library and every grand test.</p>
              <Button asChild size="sm" variant="raynuc"><Link href="/billing?upgrade=pro">Unlock with Pro</Link></Button>
            </div>
          ) : q.isLoading ? (
            <Skeleton className="h-40 rounded-xl" />
          ) : q.isError ? (
            <ErrorState error={q.error} onRetry={() => q.refetch()} />
          ) : (
            <>
              <Markdown>{q.data?.body ?? item.description ?? ""}</Markdown>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild size="sm"><Link href={`/formula-sheets/${item.slug}/download`}><Download /> Download</Link></Button>
                <Button asChild size="sm" variant="secondary"><Link href={`/library/${item.slug}`}>Open full page</Link></Button>
              </div>
            </>
          )}
        </div>
      )}
    </li>
  );
}

export function FormulaSheets() {
  const q = useQuery({ queryKey: ["library", "formula_sheet"], queryFn: () => api.library({ type: "formula_sheet" }) });
  const items = useMemo(() => q.data?.data ?? [], [q.data]);
  const subjects = useMemo(() => [...new Set(items.map((i) => i.subject?.name ?? "General"))], [items]);
  const [subject, setSubject] = useState<string>("all");

  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  if (q.isLoading) return <Skeleton className="h-80 rounded-[20px]" />;
  if (!items.length) {
    return <EmptyState icon={Sigma} title="No formula sheets yet" description="Sheets appear here as soon as the content team publishes them." />;
  }
  const shown = items.filter((i) => subject === "all" || (i.subject?.name ?? "General") === subject);
  return (
    <div>
      <Segmented label="Subject" value={subject} onChange={setSubject} options={[{ value: "all", label: "All subjects" }, ...subjects.map((s) => ({ value: s, label: s }))]} />
      <Card className="mt-5 overflow-hidden">
        <ol>
          {shown.map((item, i) => <SheetRow key={item.slug} item={item} n={i + 1} />)}
        </ol>
      </Card>
      <p className="mt-3 text-[0.8125rem] text-subtle">More sheets are added as the library grows. Notes, flashcards and lectures are in the <Link href="/library" className="text-brand hover:underline">Library</Link>.</p>
    </div>
  );
}
