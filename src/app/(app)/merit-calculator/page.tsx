import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { AggregateCalculator, FormulaTable } from "@/components/aggregate/calculator";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { serverGet } from "@/lib/api/server";
import type { AggregateFormula } from "@/lib/api/types";

export const metadata: Metadata = {
  alternates: { canonical: "/merit-calculator" },
  title: "Merit calculator",
  description: "Work out your university aggregate from your entry test, FSc and Matric marks.",
};

export default async function MeritCalculatorPage() {
  const { data, error } = await serverGet<AggregateFormula[]>("/aggregate-formulas", 300);
  return (
    <AppPage>
      <AppTitle
        title="Merit calculator"
        description="Pick a university and programme, enter your marks, and see your aggregate and what each part adds. Weights come from public sources, so confirm them on the official notice."
      />
      {error ? (
        <ErrorState error={error} />
      ) : !data?.length ? (
        <EmptyState title="No formulas yet" description="Merit formulas will appear here once they're added." />
      ) : (
        <>
          <Suspense fallback={<Skeleton className="h-96 rounded-[20px]" />}>
            <AggregateCalculator formulas={data} compact />
          </Suspense>
          <section className="mt-12">
            <h2 className="display text-[1.625rem] font-bold">Every formula at a glance</h2>
            <p className="mt-1.5 max-w-2xl text-[0.9375rem] text-muted">How much each university weighs the entry test against FSc and Matric.</p>
            <div className="mt-5"><FormulaTable formulas={data} /></div>
          </section>
        </>
      )}
    </AppPage>
  );
}
