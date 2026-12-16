import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { EntryTest } from "@/lib/api/types";
import { Container, PageHeader } from "@/components/ui/section";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { UniversityLogo } from "@/components/site/university-logo";

export const metadata: Metadata = {
  alternates: { canonical: "/tests" },
  title: "Entry tests",
  description: "Patterns, subjects and grand tests for NUST NET, FAST, NED, GIKI, UET ECAT, IBA, LUMS, PIEAS, COMSATS, Air University, MDCAT and more.",
};

export default async function TestsPage() {
  const { data: tests, error } = await serverGet<EntryTest[]>("/entry-tests", 300);
  return (
    <Container>
      <PageHeader
        eyebrow="Entry tests"
        title="Choose your entry test"
        description="Each test lists the paper's sections, MCQ counts, timing and marking, compiled from public sources, with practice and grand tests built on that pattern."
      />
      <div className="pb-10">
        {error ? (
          <ErrorState error={error} />
        ) : !tests || tests.length === 0 ? (
          <EmptyState title="No entry tests yet" description="Tests appear here as soon as they're published." />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/tests/${t.slug}`}
                  className="group flex h-full flex-col rounded-[24px] bg-surface p-6 shadow-sm ring-1 ring-line transition hover:shadow-soft hover:ring-line-strong"
                >
                  <div className="flex items-start gap-4">
                    <UniversityLogo test={t} />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-[1.125rem] font-semibold tracking-[-0.015em]">{t.short_name}</h2>
                      <p className="mt-0.5 line-clamp-2 text-[0.8125rem] leading-snug text-muted">{t.university}</p>
                    </div>
                    <ChevronRight className="mt-1 size-4 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-fg" />
                  </div>
                  <dl className="mt-7 grid grid-cols-3 gap-3">
                    <div>
                      <dd className="display text-[1.625rem] font-bold tabular-nums">{t.total_mcqs}</dd>
                      <dt className="text-[0.75rem] text-muted">MCQs</dt>
                    </div>
                    <div>
                      <dd className="display text-[1.625rem] font-bold tabular-nums">{t.duration_minutes}</dd>
                      <dt className="text-[0.75rem] text-muted">minutes</dt>
                    </div>
                    <div>
                      <dd className="display text-[1.625rem] font-bold tabular-nums">{t.negative_marking > 0 ? `−${t.negative_marking}` : "0"}</dd>
                      <dt className="text-[0.75rem] text-muted">per wrong</dt>
                    </div>
                  </dl>
                  {t.mocks_count !== undefined && t.mocks_count > 0 && (
                    <p className="mt-6 border-t border-line pt-4 text-[0.8125rem] font-medium text-brand">{t.mocks_count} grand test{t.mocks_count === 1 ? "" : "s"} ready</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}
