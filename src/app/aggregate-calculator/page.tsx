import type { Metadata } from "next";
import { Suspense } from "react";
import { serverGet } from "@/lib/api/server";
import type { AggregateFormula } from "@/lib/api/types";
import { Container, PageHeader } from "@/components/ui/section";
import { ErrorState, EmptyState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { AggregateCalculator } from "@/components/aggregate/calculator";

export const metadata: Metadata = {
  title: "Aggregate calculator",
  description: "Calculate your merit aggregate for NUST, FAST, NED, GIKI, UET, PIEAS, COMSATS, Air University, MDCAT and more using each university's published weightage.",
};

export default async function AggregatePage() {
  const { data, error } = await serverGet<AggregateFormula[]>("/aggregate-formulas", 300);
  return (
    <Container>
      <PageHeader
        eyebrow="Tools"
        title="Aggregate calculator"
        description="Pick your university and programme, enter your marks, and see your aggregate with the contribution of each part. Weightages come from public sources — check the source link and the official notice."
      />
      <div className="py-10">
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
    </Container>
  );
}
