"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Clock, Flag, LayoutGrid, ListChecks, Lock, MinusCircle, Sparkles, Timer } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState, ProLock } from "@/components/ui/states";
import { Stat } from "@/components/ui/section";
import { pct } from "@/lib/utils";

export function MockDetailView({ slug }: { slug: string }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const q = useQuery({ queryKey: ["mock", slug, status], queryFn: () => api.mock(slug), enabled: status !== "loading" });
  const start = useMutation({
    mutationFn: () => api.startMock(slug),
    onSuccess: (a) => router.push(`/exam/${a.id}`),
    onError: (e: ApiError) => {
      if (e.code === "pro_required") toast.error("This paper is part of Pro.", { action: { label: "Go Pro", onClick: () => router.push("/billing?upgrade=pro") } });
      else toast.error(e.message);
    },
  });

  if (q.isPending)
    return (
      <div className="mt-10 space-y-4" aria-busy="true">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  if (q.isError) {
    const e = q.error as ApiError;
    return <ErrorState className="mt-10" title={e.status === 404 ? "Paper not found" : undefined} error={e} onRetry={e.status === 404 ? undefined : () => q.refetch()} />;
  }
  const m = q.data;
  const t = m.entry_test;
  const sections = t?.sections ?? [];
  const totalPattern = sections.reduce((s, x) => s + x.mcq_count, 0);
  const scale = totalPattern > 0 ? m.questions_count / totalPattern : 1;
  const neg = t?.negative_marking ?? 0;
  const best = m.my_best;

  const onStart = () => {
    if (status !== "authenticated") return router.push(`/login?next=${encodeURIComponent(pathname)}`);
    start.mutate();
  };

  return (
    <div>
      <Link href={t ? `/mocks?test=${t.slug}` : "/mocks"} className="inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-brand hover:underline">
        <ArrowLeft className="size-4" /> Grand tests
      </Link>
      <header className="mt-6 flex flex-col gap-6 pb-2 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap gap-1.5">
            {t && <Badge>{t.short_name}</Badge>}
            {m.is_pro ? <Badge variant="pro">{m.locked && <Lock />}Pro</Badge> : <Badge variant="success">Free</Badge>}
          </div>
          <h1 className="display mt-3 text-[2rem] font-bold text-balance sm:text-[2.5rem]">{m.title}</h1>
          {m.description && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{m.description}</p>}
        </div>
        {!m.locked && (
          <Button size="lg" onClick={onStart} loading={start.isPending} className="w-full lg:w-auto">
            <Timer /> {status === "authenticated" ? "Start paper" : "Log in to start"}
          </Button>
        )}
      </header>

      {m.locked ? (
        <ProLock what="this paper" className="mt-8" />
      ) : null}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Questions" value={m.questions_count} />
        <Stat label="Time" value={`${m.duration_minutes}m`} />
        <Stat label="Negative marking" value={neg ? `−${neg}` : "None"} hint={neg ? "per wrong answer" : undefined} />
        <Stat label="Attempts so far" value={m.attempts_count} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px]">
        <Card className="self-start">
          <CardContent>
            <h2 className="text-[0.9375rem] font-semibold">Paper pattern</h2>
            {sections.length === 0 ? (
              <p className="mt-3 text-sm text-muted">One mixed section.</p>
            ) : (
              <div className="-mx-5 mt-4 overflow-x-auto sm:-mx-6">
                <table className="w-full min-w-[380px] text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-subtle">
                      <th scope="col" className="py-2 pl-5 pr-2 font-medium sm:pl-6">Section</th>
                      <th scope="col" className="px-2 py-2 text-right font-medium">MCQs</th>
                      <th scope="col" className="px-2 py-2 text-right font-medium">Marks</th>
                      <th scope="col" className="py-2 pl-2 pr-5 text-right font-medium sm:pr-6">Negative</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sections.map((s) => (
                      <tr key={s.id} className="border-b border-line last:border-0">
                        <td className="py-2.5 pl-5 pr-2 sm:pl-6">{s.name}{s.duration_minutes ? <span className="ml-2 text-xs text-subtle">{s.duration_minutes} min</span> : null}</td>
                        <td className="px-2 py-2.5 text-right tabular-nums">{Math.round(s.mcq_count * scale)}</td>
                        <td className="px-2 py-2.5 text-right tabular-nums">+{s.marks_per_correct ?? t?.marks_per_correct ?? 1}</td>
                        <td className="py-2.5 pl-2 pr-5 text-right tabular-nums sm:pr-6">{(s.negative_marking ?? neg) ? `−${s.negative_marking ?? neg}` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {scale < 0.99 && <p className="mt-3 text-xs text-subtle">A shorter paper that keeps the real section balance.</p>}
            {t && (
              <p className="mt-3 text-xs text-subtle">
                Pattern from public sources. <Link href={`/tests/${t.slug}`} className="underline underline-offset-2">see sources and notes</Link>.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          {best && (
            <Card>
              <CardContent>
                <p className="flex items-center gap-2 text-sm font-medium"><CheckCircle2 className="size-4 text-success" />Your best attempt</p>
                <p className="display mt-3 text-4xl font-bold tabular-nums">{best.score ?? "—"}<span className="text-xl text-subtle"> / {best.max_score ?? m.questions_count}</span></p>
                <p className="mt-1 text-sm text-muted">Accuracy {pct(best.accuracy)}{best.percentile != null && `, ${pct(best.percentile)} percentile`}</p>
                {best.id && (
                  <Button asChild variant="secondary" size="sm" className="mt-4 w-full"><Link href={`/results/${best.id}`}>Review attempt</Link></Button>
                )}
              </CardContent>
            </Card>
          )}
          <Card>
            <CardContent>
              <h2 className="text-[0.9375rem] font-semibold">How it works</h2>
              <ul className="mt-4 space-y-3 text-sm text-muted">
                <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-brand" />One {m.duration_minutes}-minute timer runs on the server. The paper submits itself when time is up, even if you close the tab.</li>
                <li className="flex gap-3"><LayoutGrid className="mt-0.5 size-4 shrink-0 text-brand" />Jump between sections and questions with the palette. Change answers any time before submitting.</li>
                <li className="flex gap-3"><Flag className="mt-0.5 size-4 shrink-0 text-brand" />Flag questions to revisit before you submit.</li>
                <li className="flex gap-3"><MinusCircle className="mt-0.5 size-4 shrink-0 text-brand" />{neg ? `Each wrong answer costs ${neg} marks. Skipping costs nothing.` : "No negative marking, so attempt every question."}</li>
                <li className="flex gap-3"><ListChecks className="mt-0.5 size-4 shrink-0 text-brand" />After submitting: score, section breakdown, percentile among students and a full review with explanations.</li>
                <li className="flex gap-3"><Sparkles className="mt-0.5 size-4 shrink-0 text-brand" />Raynuc stays off during the paper and opens on the review screen.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
