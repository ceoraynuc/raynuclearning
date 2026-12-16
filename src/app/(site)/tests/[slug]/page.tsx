import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calculator, ChevronRight, ExternalLink, Lock, Timer } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { EntryTestDetail } from "@/lib/api/types";
import { Container } from "@/components/ui/section";
import { UniversityLogo } from "@/components/site/university-logo";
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
    alternates: { canonical: `/tests/${slug}` },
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

  const shades = ["bg-brand", "bg-brand/60", "bg-brand/35", "bg-brand/20", "bg-brand/10"];

  return (
    <Container>
      <div className="flex flex-col gap-8 pb-10 pt-10 sm:pt-14 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-2xl gap-5">
          <UniversityLogo test={t} size="lg" className="hidden sm:grid" />
          <div>
            <Link href="/tests" className="text-sm font-semibold text-brand hover:underline">Entry tests</Link>
            <h1 className="display mt-2 text-[2.125rem] font-bold text-balance sm:text-[2.875rem]">{t.short_name}</h1>
            <p className="mt-1 text-[0.9375rem] font-medium">{t.university}</p>
            {t.description && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{t.description}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="lg"><Link href={`/practice?test=${t.id}`}>Practise for {t.short_name}</Link></Button>
          {t.mocks[0] && <Button asChild size="lg" variant="secondary"><Link href={`/mocks/${t.mocks[0].slug}`}>Sit a grand test</Link></Button>}
        </div>
      </div>

      <dl className="grid grid-cols-2 overflow-hidden rounded-[24px] bg-surface shadow-sm ring-1 ring-line sm:grid-cols-4">
        {[
          { v: t.total_mcqs, l: "MCQs" },
          { v: t.duration_minutes, l: "minutes" },
          { v: `+${t.marks_per_correct}`, l: "per correct answer" },
          { v: t.negative_marking > 0 ? `−${t.negative_marking}` : "0", l: t.negative_marking > 0 ? "per wrong answer" : "no negative marking" },
        ].map((x, i) => (
          <div key={x.l} className={`px-6 py-6 ${i % 2 ? "border-l border-line" : ""} ${i >= 2 ? "border-t border-line sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}>
            <dd className="display text-[2.25rem] font-bold tabular-nums">{x.v}</dd>
            <dt className="text-[0.8125rem] text-muted">{x.l}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="pattern" className="rounded-[24px] bg-surface p-6 shadow-sm ring-1 ring-line sm:p-7">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="pattern" className="text-[1.1875rem] font-semibold tracking-[-0.015em]">Paper pattern</h2>
            <Badge variant={tone} className="capitalize">{t.pattern_confidence} confidence</Badge>
          </div>
          {totalSectionMcqs > 0 && (
            <div className="mt-6 flex h-4 gap-1 overflow-hidden rounded-full" aria-hidden>
              {t.sections.map((s, i) => <div key={s.id} className={`${shades[i % shades.length]} rounded-full`} style={{ width: `${(s.mcq_count / totalSectionMcqs) * 100}%` }} />)}
            </div>
          )}
          <ul className="mt-6 divide-y divide-line">
            {t.sections.map((s, i) => (
              <li key={s.id} className="flex items-center gap-4 py-3.5">
                <span className={`size-3 shrink-0 rounded-full ${shades[i % shades.length]}`} aria-hidden />
                <span className="flex-1 text-[0.9375rem] font-medium">{s.name}</span>
                <span className="hidden text-[0.8125rem] text-muted sm:inline">{s.duration_minutes ? `${s.duration_minutes} min` : ""}</span>
                <span className="hidden text-[0.8125rem] text-muted sm:inline">+{s.marks_per_correct ?? t.marks_per_correct} / −{s.negative_marking ?? t.negative_marking}</span>
                <span className="w-24 text-right">
                  <span className="text-[1.0625rem] font-semibold tabular-nums">{s.mcq_count}</span>
                  <span className="ml-1.5 text-[0.75rem] text-subtle">{totalSectionMcqs ? Math.round((s.mcq_count / totalSectionMcqs) * 100) : 0}%</span>
                </span>
              </li>
            ))}
          </ul>
          {t.notes && <p className="mt-5 rounded-2xl bg-surface-2 p-4 text-[0.8438rem] leading-relaxed text-muted">{t.notes}</p>}
          <div className="mt-4 text-[0.75rem] text-subtle">
            {t.pattern_updated_at && <p>Pattern last reviewed {formatDate(t.pattern_updated_at)}. Always confirm with the official notice.</p>}
            {(t.official_url || t.source_urls.length > 0) && (
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {t.official_url && (
                  <li><a href={t.official_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand hover:underline">Official page <ExternalLink className="size-3" /></a></li>
                )}
                {t.source_urls.map((u, i) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand hover:underline">
                      Source {i + 1}: {new URL(u).hostname.replace(/^www\./, "")} <ExternalLink className="size-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-[24px] bg-surface p-6 shadow-sm ring-1 ring-line">
            <h2 className="text-[0.9375rem] font-semibold">Grand tests</h2>
            {t.mocks.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No grand tests published for this entry test yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {t.mocks.map((m) => (
                  <li key={m.id}>
                    <Link href={`/mocks/${m.slug}`} className="group flex items-center gap-3 py-3">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.875rem] font-medium group-hover:text-brand">{m.title}</span>
                        <span className="mt-0.5 flex items-center gap-3 text-[0.75rem] text-muted">
                          <span className="inline-flex items-center gap-1"><Timer className="size-3" /> {m.duration_minutes} min</span>
                          <span>{m.questions_count} MCQs</span>
                        </span>
                      </span>
                      {m.is_pro ? <Badge variant="pro"><Lock /> Pro</Badge> : <Badge variant="success">Free</Badge>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="rounded-[24px] bg-panel p-6 text-white">
            <h2 className="text-[0.9375rem] font-semibold">Adaptive test</h2>
            <p className="mt-1 text-[0.875rem] text-white/80">A short test weighted toward the {t.short_name} topics you miss most.</p>
            <Button asChild size="sm" className="mt-4 bg-white text-brand shadow-none hover:bg-white/90"><Link href={`/adaptive?test=${t.id}`}>Start adaptive test</Link></Button>
          </section>
          {t.aggregate_formulas.length > 0 && (
            <section className="rounded-[24px] bg-surface p-6 shadow-sm ring-1 ring-line">
              <h2 className="flex items-center gap-2 text-[0.9375rem] font-semibold"><Calculator className="size-4 text-brand" /> Merit calculator</h2>
              <ul className="mt-3 space-y-2 text-[0.875rem]">
                {t.aggregate_formulas.map((f) => (
                  <li key={f.slug}><Link href={`/aggregate-calculator?formula=${f.slug}`} className="text-brand hover:underline">{f.program}</Link></li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <section className="mt-14">
        <h2 className="text-[1.1875rem] font-semibold tracking-[-0.015em]">Practise by subject</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t.subjects.map((s) => (
            <li key={s.id}>
              <Link href={`/practice?subject=${s.id}&test=${t.id}`} className="group flex items-center gap-4 rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-line transition hover:ring-line-strong">
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-semibold">{s.name}</span>
                  <span className="text-[0.8125rem] text-muted">{s.questions_count} questions in the bank</span>
                </span>
                <ChevronRight className="size-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-fg" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
