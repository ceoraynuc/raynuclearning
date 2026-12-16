"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Clock, FileText, ListChecks, Lock, MinusCircle, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import type { Mock } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn } from "@/lib/utils";
import { SectionBars } from "./section-bars";
import type { EntryTestDetail } from "@/lib/api/types";

function PaperCard({ m, detail, index }: { m: Mock; detail: EntryTestDetail | undefined; index: number }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const start = useMutation({
    mutationFn: () => api.startMock(m.slug),
    onSuccess: (a) => router.push(`/exam/${a.id}`),
    onError: (e: ApiError) => {
      if (e.code === "pro_required") router.push("/billing?upgrade=pro");
      else toast.error(e.message);
    },
  });
  const neg = detail?.negative_marking ?? 0;
  const isMini = detail ? m.questions_count < detail.total_mcqs : false;

  return (
    <Card className={cn("flex flex-col p-5 sm:p-6", m.locked && "bg-surface/70")}>
      <div className="flex items-start gap-4">
        <span className={cn("relative grid h-14 w-11 shrink-0 place-items-center rounded-lg ring-1", m.locked ? "bg-surface-2 ring-line" : "bg-brand-soft ring-brand/20")}>
          <FileText className={cn("size-5", m.locked ? "text-subtle" : "text-brand")} />
          <span className={cn("absolute -bottom-1.5 -right-1.5 grid size-5 place-items-center rounded-full text-[0.625rem] font-bold ring-2 ring-surface", m.locked ? "bg-surface-3 text-muted" : "bg-brand text-brand-fg")}>{index + 1}</span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {m.is_pro ? <Badge variant="pro">{m.locked && <Lock />}Pro</Badge> : <Badge variant="success">Free</Badge>}
            {isMini && <Badge>Short paper</Badge>}
          </div>
          <Link href={`/mocks/${m.slug}`} className="mt-1.5 block text-[1.0625rem] font-semibold leading-snug tracking-[-0.01em] hover:underline">{m.title}</Link>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-surface-2 p-3 text-center">
        <div><p className="text-[0.6875rem] text-subtle">Questions</p><p className="text-sm font-semibold tabular-nums">{m.questions_count}</p></div>
        <div><p className="text-[0.6875rem] text-subtle">Minutes</p><p className="text-sm font-semibold tabular-nums">{m.duration_minutes}</p></div>
        <div><p className="text-[0.6875rem] text-subtle">Per wrong</p><p className={cn("text-sm font-semibold tabular-nums", neg > 0 && "text-danger")}>{neg > 0 ? `−${neg}` : "0"}</p></div>
      </div>

      <div className="mt-5 flex-1">
        {detail ? <SectionBars sections={detail.sections} questions={m.questions_count} /> : <Skeleton className="h-20" />}
      </div>

      <div className="mt-6 flex items-center gap-2">
        {m.locked ? (
          <Button asChild variant="raynuc" className="flex-1"><Link href="/billing?upgrade=pro"><Lock /> Unlock with Pro</Link></Button>
        ) : (
          <Button
            className="flex-1"
            loading={start.isPending}
            onClick={() => (status === "authenticated" ? start.mutate() : router.push(`/login?next=${encodeURIComponent(pathname)}`))}
          >
            {status === "authenticated" ? "Start paper" : "Log in to start"}
          </Button>
        )}
        <Button asChild variant="secondary"><Link href={`/mocks/${m.slug}`}>Details</Link></Button>
      </div>
    </Card>
  );
}

export function MocksList() {
  const { status } = useAuth();
  const sp = useSearchParams();
  const router = useRouter();
  const q = useQuery({ queryKey: ["mocks", status], queryFn: () => api.mocks(), enabled: status !== "loading" });

  const tests = new Map<string, string>();
  for (const m of q.data || []) if (m.entry_test) tests.set(m.entry_test.slug, m.entry_test.short_name);
  const selected = sp.get("test") && tests.has(sp.get("test")!) ? sp.get("test")! : [...tests.keys()][0] ?? "";
  const detailQ = useQuery({ queryKey: ["entry-test", selected], queryFn: () => api.entryTest(selected), enabled: !!selected });

  const setTest = (slug: string) => router.replace(`/mocks?test=${slug}`, { scroll: false });

  if (q.isPending || status === "loading")
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-10 w-full max-w-2xl" />
        <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-[20px]" />)}</div>
      </div>
    );
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  if (!tests.size) return <EmptyState title="No grand tests yet" description="Papers appear here as soon as they're published." />;

  const papers = q.data.filter((m) => m.entry_test?.slug === selected);
  const d = detailQ.data;

  return (
    <div className="space-y-6">
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div role="radiogroup" aria-label="Entry test" className="inline-flex gap-0.5 rounded-xl bg-surface-3/70 p-1">
          {[...tests.entries()].map(([slug, name]) => (
            <button
              key={slug}
              type="button"
              role="radio"
              aria-checked={selected === slug}
              onClick={() => setTest(slug)}
              className={cn(
                "whitespace-nowrap rounded-[9px] px-3 py-1.5 text-[0.8125rem] font-medium transition",
                selected === slug ? "bg-surface text-fg shadow-soft" : "text-muted hover:text-fg",
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <Card variant="muted" className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        {d ? (
          <>
            <div className="min-w-0">
              <p className="display text-[1.625rem] font-bold">{d.short_name}</p>
              <p className="text-[0.8125rem] text-muted">{d.university}</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-muted">
              <span className="flex items-center gap-1.5"><ListChecks className="size-4" /> {d.total_mcqs} questions</span>
              <span className="flex items-center gap-1.5"><Clock className="size-4" /> {d.duration_minutes} min</span>
              <span className="flex items-center gap-1.5"><MinusCircle className="size-4" /> {d.negative_marking > 0 ? `−${d.negative_marking} per wrong` : "No negative marking"}</span>
              <span className="flex items-center gap-1.5"><Users className="size-4" /> {papers.length} {papers.length === 1 ? "paper" : "papers"}</span>
            </div>
          </>
        ) : (
          <Skeleton className="h-12 w-full" />
        )}
      </Card>

      {papers.length === 0 ? (
        <EmptyState title="No papers for this test yet" description="Try another university, or practise its subjects meanwhile." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {papers.map((m, i) => <PaperCard key={m.id} m={m} detail={d} index={i} />)}
        </div>
      )}
      <p className="text-[0.75rem] text-subtle">
        Papers are built from Raynuc&apos;s question bank to match each test&apos;s published pattern.{" "}
        {d && <Link href={`/tests/${d.slug}`} className="font-medium text-brand hover:underline">Pattern sources</Link>}
      </p>
    </div>
  );
}
