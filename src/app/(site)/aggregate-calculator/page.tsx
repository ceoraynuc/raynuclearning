import type { Metadata } from "next";
import { Suspense } from "react";
import { serverGet } from "@/lib/api/server";
import type { AggregateFormula } from "@/lib/api/types";
import { Container, PageHeader } from "@/components/ui/section";
import { ErrorState, EmptyState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { AggregateCalculator, FormulaTable } from "@/components/aggregate/calculator";

export const metadata: Metadata = {
  alternates: { canonical: "/aggregate-calculator" },
  title: "Aggregate calculator",
  description: "Calculate your merit aggregate for NUST, FAST, NED, GIKI, UET, PIEAS, COMSATS, Air University, MDCAT and more using each university's published weightage.",
};

export default async function AggregatePage() {
  const { data, error } = await serverGet<AggregateFormula[]>("/aggregate-formulas", 300);
  return (
    <Container>
      <PageHeader
        eyebrow="Merit calculator"
        title="Work out your aggregate"
        description="Pick your university and programme, enter your marks, and see your aggregate with what each part contributes. Weights come from public sources, so check the source link and the official notice."
      />
      <div id="calculator" className="scroll-mt-24 pb-10">
        {error ? (
          <ErrorState error={error} />
        ) : !data || data.length === 0 ? (
          <EmptyState title="No formulas yet" />
        ) : (
          <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
            <AggregateCalculator formulas={data} />
          </Suspense>
        )}
      </div>
      {data && data.length > 0 && (
        <section className="pt-10">
          <h2 className="display text-[1.75rem] font-bold sm:text-[2.125rem]">Every formula at a glance</h2>
          <p className="mt-2 max-w-2xl text-[0.9375rem] text-muted">How much each university weighs the entry test against your FSc and Matric marks.</p>
          <div className="mt-6"><FormulaTable formulas={data} /></div>
        </section>
      )}
    </Container>
  );
}
