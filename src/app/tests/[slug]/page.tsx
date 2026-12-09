import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Calculator, ExternalLink, Lock, Timer } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { EntryTestDetail } from "@/lib/api/types";
import { Container, PageHeader, Stat } from "@/components/ui/section";
import { ErrorState } from "@/components/ui/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export async function generateMetadata(props: PageProps<"/tests/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const { data } = await serverGet<EntryTestDetail>(`/entry-tests/${slug}`, 300);
  if (!data) return { title: "Entry test" };
  return {
    title: `${data.short_name} pattern, practice & mocks`,
    description: `${data.short_name} (${data.university}): ${data.total_mcqs} MCQs in ${data.duration_minutes} minutes. Section-wise pattern, topic practice and full mocks.`,
  };
}

const confidenceTone = { high: "success", medium: "warn", low: "danger" } as const;

export default async function TestDetailPage(props: PageProps<"/tests/[slug]">) {
  const { slug } = await props.params;
  const { data: t, error } = await serverGet<EntryTestDetail>(`/entry-tests/${slug}`, 300);
  if (error === "not_found") notFound();
  if (!t) {
    return (
      <Container className="py-16">
        <ErrorState error={error} />
      </Container>
    );
  }
  const tone = confidenceTone[t.pattern_confidence as keyof typeof confidenceTone] ?? "default";
  const totalSectionMcqs = t.sections.reduce((n, s) => n + s.mcq_count, 0);

  return (
    <Container>
      <PageHeader
        eyebrow={t.university}
        title={t.name}
        description={t.description}
        actions={
          <>
            <Button asChild>
              <Link href={`/practice?test=${t.id}`}>Practise for {t.short_name} <ArrowRight /></Link>
            </Button>
            {t.mocks[0] && (
              <Button asChild variant="secondary">
                <Link href={`/mocks/${t.mocks[0].slug}`}>Take a mock</Link>
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 py-8 sm:grid-cols-4">
        <Stat label="MCQs" value={t.total_mcqs} />
        <Stat label="Duration" value={`${t.duration_minutes}`} hint="minutes" />
        <Stat label="Per correct" value={`+${t.marks_per_correct}`} hint="marks" />
        <Stat label="Negative marking" value={t.negative_marking > 0 ? `−${t.negative_marking}` : "0"} hint={t.negative_marking > 0 ? "per wrong answer" : "no penalty"} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="pattern">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="pattern" className="text-xl font-semibold tracking-tight">Paper pattern</h2>
            <Badge variant={tone}>{t.pattern_confidence} confidence</Badge>
          </div>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  <th className="px-4 py-3 font-medium">Section</th>
                  <th className="px-4 py-3 text-right font-medium">MCQs</th>
                  <th className="px-4 py-3 text-right font-medium">Share</th>
                  <th className="px-4 py-3 text-right font-medium">Time</th>
                  <th className="px-4 py-3 text-right font-medium">Marking</th>
                </tr>
              </thead>
              <tbody>
                {t.sections.map((s) => (
                  <tr key={s.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{s.mcq_count}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-muted">
                      {totalSectionMcqs ? Math.round((s.mcq_count / totalSectionMcqs) * 100) : 0}%
                    </td>
                    <td className="px-4 py-3 text-right text-muted">{s.duration_minutes ? `${s.duration_minutes} min` : "—"}</td>
                    <td className="px-4 py-3 text-right text-muted">
                      {s.marks_per_correct ?? t.marks_per_correct} / −{s.negative_marking ?? t.negative_marking}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {t.notes && <p className="mt-4 text-sm leading-relaxed text-muted">{t.notes}</p>}
          <div className="mt-4 text-xs text-subtle">
            {t.pattern_updated_at && <p>Pattern last reviewed {formatDate(t.pattern_updated_at)}. Always confirm with the official notice.</p>}
            {(t.official_url || t.source_urls.length > 0) && (
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {t.official_url && (
                  <li><a href={t.official_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">Official page <ExternalLink className="size-3" /></a></li>
                )}
                {t.source_urls.map((u, i) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
                      Source {i + 1}: {new URL(u).hostname.replace(/^www\./, "")} <ExternalLink className="size-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <h2 className="mt-12 text-xl font-semibold tracking-tight">Practise by subject</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {t.subjects.map((s) => (
              <li key={s.id}>
                <Link href={`/practice?subject=${s.id}&test=${t.id}`} className="group flex items-center justify-between rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong">
                  <span>
                    <span className="block font-medium">{s.name}</span>
                    <span className="text-xs text-muted">{s.questions_count} questions in the bank</span>
                  </span>
                  <ArrowRight className="size-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-fg" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-semibold">Mocks</h2>
            {t.mocks.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No mocks published for this test yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {t.mocks.map((m) => (
                  <li key={m.id}>
                    <Link href={`/mocks/${m.slug}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:underline">
                      <span>
                        <span className="block font-medium">{m.title}</span>
                        <span className="flex items-center gap-1 text-xs text-muted"><Timer className="size-3" /> {m.duration_minutes} min · {m.questions_count} MCQs</span>
                      </span>
                      {m.is_pro ? <Badge variant="ink"><Lock /> Pro</Badge> : <Badge>Free</Badge>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {t.aggregate_formulas.length > 0 && (
            <section className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="flex items-center gap-2 font-semibold"><Calculator className="size-4" /> Aggregate</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {t.aggregate_formulas.map((f) => (
                  <li key={f.slug}>
                    <Link href={`/aggregate-calculator?formula=${f.slug}`} className="underline underline-offset-4">{f.program}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="rounded-2xl border border-line bg-surface-2 p-5">
            <h2 className="font-semibold">Adaptive test</h2>
            <p className="mt-1 text-sm text-muted">A short test weighted toward the {t.short_name} topics you miss most.</p>
            <Button asChild size="sm" variant="secondary" className="mt-4"><Link href={`/adaptive?test=${t.id}`}>Start adaptive test</Link></Button>
          </section>
        </aside>
      </div>
    </Container>
  );
}
