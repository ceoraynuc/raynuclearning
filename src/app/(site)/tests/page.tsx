import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, Clock, FileText, Minus, Timer } from "lucide-react";
import { serverGet } from "@/lib/api/server";
import type { EntryTest } from "@/lib/api/types";
import { Container, PageHeader } from "@/components/ui/section";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Entry tests",
  description: "Patterns, subjects and mocks for NUST NET, FAST, NED, GIKI, UET ECAT, IBA, LUMS, PIEAS, COMSATS, Air University, MDCAT and more.",
};

function hours(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export default async function TestsPage() {
  const { data: tests, error } = await serverGet<EntryTest[]>("/entry-tests", 300);
  return (
    <Container>
      <PageHeader
        eyebrow="Entry tests"
        title="Choose your entry test"
        description="Each test page lists the paper's sections, MCQ counts, timing and marking — compiled from public sources and kept up to date by our team — plus practice and mocks built on that pattern."
      />
      <div className="py-10">
        {error ? (
          <ErrorState error={error} />
        ) : !tests || tests.length === 0 ? (
          <EmptyState title="No entry tests yet" description="Tests will appear here as soon as they're published." />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/tests/${t.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition hover:border-line-strong hover:shadow-soft sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold tracking-tight">{t.short_name}</h2>
                    <ArrowUpRight className="size-4 shrink-0 text-subtle transition group-hover:text-fg" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{t.university}</p>
                  <dl className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-4 text-xs">
                    <div>
                      <dt className="flex items-center gap-1 text-subtle"><FileText className="size-3" /> MCQs</dt>
                      <dd className="mt-1 font-medium tabular-nums">{t.total_mcqs}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 text-subtle"><Clock className="size-3" /> Time</dt>
                      <dd className="mt-1 font-medium">{hours(t.duration_minutes)}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 text-subtle"><Minus className="size-3" /> Negative</dt>
                      <dd className="mt-1 font-medium">{t.negative_marking > 0 ? `−${t.negative_marking}` : "None"}</dd>
                    </div>
                  </dl>
                  {t.mocks_count !== undefined && (
                    <div className="mt-4">
                      <Badge><Timer /> {t.mocks_count} mock{t.mocks_count === 1 ? "" : "s"}</Badge>
                    </div>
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
